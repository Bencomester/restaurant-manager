package hu.unideb.inf.restaurant_manager.service.impl;

import hu.unideb.inf.restaurant_manager.config.SecurityUtil;
import hu.unideb.inf.restaurant_manager.data.entity.*;
import hu.unideb.inf.restaurant_manager.data.enums.OrderStatus;
import hu.unideb.inf.restaurant_manager.data.enums.Role;
import hu.unideb.inf.restaurant_manager.data.repository.MenuRepository;
import hu.unideb.inf.restaurant_manager.data.repository.OrderRepository;
import hu.unideb.inf.restaurant_manager.data.repository.TableRepository;
import hu.unideb.inf.restaurant_manager.data.repository.UserRepository;
import hu.unideb.inf.restaurant_manager.service.OrderService;
import hu.unideb.inf.restaurant_manager.service.dto.OrderCreateDto;
import hu.unideb.inf.restaurant_manager.service.dto.OrderDto;
import hu.unideb.inf.restaurant_manager.service.mapper.OrderMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final TableRepository tableRepository;
    private final MenuRepository menuRepository;
    private final OrderMapper orderMapper;
    private final SecurityUtil securityUtil;

    @Override
    @Transactional(readOnly = true)
    @PreAuthorize("hasAnyRole('WAITER', 'COOK', 'ADMIN')")
    public List<OrderDto> findAll() {
        return orderMapper.toDto(orderRepository.findAllByOrderByCreatedAtDesc());
    }

    @Override
    @Transactional(readOnly = true)
    @PreAuthorize("hasAnyRole('COOK', 'ADMIN')")
    public List<OrderDto> findKitchenOrders() {
        return orderMapper.toDto(
                orderRepository.findAllByStatusInOrderByCreatedAtAscIdAsc(OrderStatus.kitchenStatuses())
        );
    }

    @Override
    @Transactional(readOnly = true)
    @PreAuthorize("hasAnyRole('WAITER', 'COOK', 'ADMIN')")
    public List<OrderDto> findByTableId(Long tableId) {
        if (!tableRepository.existsById(tableId)) {
            throw new IllegalArgumentException("Table not found with id: " + tableId);
        }
        return orderMapper.toDto(orderRepository.findAllByTable_IdOrderByCreatedAtDescIdDesc(tableId));
    }

    @Override
    @Transactional(readOnly = true)
    @PreAuthorize("hasAnyRole('WAITER', 'COOK', 'ADMIN') or @securityUtil.isOrderOwner(#id)")
    public OrderDto findById(Long id) {
        return orderMapper.toDto(getOrderOrThrow(id));
    }

    @Override
    @Transactional(readOnly = true)
    @PreAuthorize("hasAnyRole('WAITER', 'COOK', 'ADMIN') or @securityUtil.isSelf(#userId)")
    public List<OrderDto> findByUserId(Long userId) {
        getUserOrThrow(userId);
        return orderMapper.toDto(orderRepository.findAllByUser_idOrderByCreatedAtDesc(userId));
    }

    @Override
    @Transactional
    @PreAuthorize("hasAnyRole('WAITER', 'ADMIN') or @securityUtil.isSelf(#createDto.userId)")
    public OrderDto createOrder(OrderCreateDto createDto) {
        UserEntity user = getUserOrThrow(createDto.getUserId());

        if (user.getTable() == null) {
            throw new IllegalArgumentException("User must select a table before placing an order");
        }

        OrderEntity order = new OrderEntity();
        order.setUser(user);
        order.setTable(user.getTable());
        order.setNote(createDto.getNote());
        order.setStatus(OrderStatus.PENDING);

        List<OrderItemEntity> orderItems = createDto.getItems().stream()
                .map(itemDto -> buildOrderItem(order, itemDto))
                .toList();

        order.getItems().addAll(orderItems);
        return orderMapper.toDto(orderRepository.save(order));
    }

    @Override
    @Transactional
    @PreAuthorize("hasAnyRole('WAITER', 'ADMIN') or @securityUtil.isOrderOwner(#id)")
    public OrderDto updateOrder(Long id, OrderCreateDto updateDto) {
        OrderEntity order = getOrderOrThrow(id);
        ensureOrderModifiableByCurrentUser(order);
        order.setNote(updateDto.getNote());

        List<OrderItemEntity> updatedItems = updateDto.getItems().stream()
                .map(itemDto -> buildOrderItem(order, itemDto))
                .toList();

        order.getItems().clear();
        order.getItems().addAll(updatedItems);
        return orderMapper.toDto(orderRepository.save(order));
    }

    private OrderItemEntity buildOrderItem(OrderEntity order, OrderCreateDto.OrderItemDto itemDto) {
        MenuEntity menu = getMenuOrThrow(itemDto.getMenuId());
        if (!Boolean.TRUE.equals(menu.getActive())) {
            throw new IllegalArgumentException("Menu item is currently inactive: " + menu.getName());
        }
        OrderItemEntity orderItem = new OrderItemEntity();
        orderItem.setOrder(order);
        orderItem.setMenu(menu);
        orderItem.setAmount(itemDto.getAmount());
        orderItem.setPrice(menu.getPrice());
        return orderItem;
    }

    @Override
    @Transactional
    @PreAuthorize("hasAnyRole('WAITER', 'COOK', 'ADMIN')")
    public OrderDto updateStatus(Long id, OrderStatus status) {
        if (status == null) {
            throw new IllegalArgumentException("Order status is required");
        }

        OrderEntity order = getOrderOrThrow(id);
        OrderStatus currentStatus = order.getStatus();

        if (!currentStatus.canTransitionTo(status)) {
            throw new IllegalArgumentException(
                    "Invalid order status transition from " + currentStatus + " to " + status
            );
        }

        Role currentRole = securityUtil.getCurrentUser().getRole();
        if (!currentStatus.canRoleTransitionTo(currentRole, status)) {
            throw new AccessDeniedException(
                    "Role " + currentRole + " is not allowed to change order status from "
                            + currentStatus + " to " + status
            );
        }

        order.setStatus(status);
        OrderEntity savedOrder = orderRepository.saveAndFlush(order);

        if (status == OrderStatus.COMPLETED && savedOrder.getTable() != null) {
            releaseTableIfNoActiveOrders(savedOrder.getTable(), savedOrder.getUser());
        }

        return orderMapper.toDto(savedOrder);
    }

    @Override
    @Transactional
    @PreAuthorize("hasAnyRole('WAITER', 'ADMIN') or @securityUtil.isOrderOwner(#id)")
    public void deleteById(Long id) {
        OrderEntity order = getOrderOrThrow(id);
        ensureOrderModifiableByCurrentUser(order);
        orderRepository.delete(order);
    }

    private void ensureOrderModifiableByCurrentUser(OrderEntity order) {
        if (order.getStatus().isTerminal()) {
            throw new IllegalArgumentException("Cannot modify or delete a " + order.getStatus() + " order");
        }
        if (securityUtil.getCurrentUser().getRole() == Role.GUEST && order.getStatus() != OrderStatus.PENDING) {
            throw new IllegalArgumentException("Guests can only modify or delete PENDING orders");
        }
    }

    private void releaseTableIfNoActiveOrders(TableEntity table, UserEntity orderUser) {
        if (!orderRepository.existsByTable_IdAndStatusIn(table.getId(), OrderStatus.activeStatuses())) {
            UserEntity seatedUser = table.getUser();
            if (seatedUser != null && seatedUser.getId().equals(orderUser.getId())) {
                seatedUser.setTable(null);
                userRepository.saveAndFlush(seatedUser);
                table.setUser(null);
            }
        }
    }

    private OrderEntity getOrderOrThrow(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Order not found with id: " + id));
    }

    private UserEntity getUserOrThrow(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found with id: " + id));
    }

    private MenuEntity getMenuOrThrow(Long id) {
        return menuRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Menu item not found with id: " + id));
    }
}