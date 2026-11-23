package hu.unideb.inf.restaurant_manager.service.impl;

import hu.unideb.inf.restaurant_manager.config.SecurityUtil;
import hu.unideb.inf.restaurant_manager.data.entity.*;
import hu.unideb.inf.restaurant_manager.data.enums.OrderStatus;
import hu.unideb.inf.restaurant_manager.data.repository.MenuRepository;
import hu.unideb.inf.restaurant_manager.data.repository.OrderRepository;
import hu.unideb.inf.restaurant_manager.data.repository.TableRepository;
import hu.unideb.inf.restaurant_manager.data.repository.UserRepository;
import hu.unideb.inf.restaurant_manager.service.OrderService;
import hu.unideb.inf.restaurant_manager.service.dto.OrderCreateDto;
import hu.unideb.inf.restaurant_manager.service.dto.OrderDto;
import hu.unideb.inf.restaurant_manager.service.mapper.OrderMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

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
    public List<OrderDto> findAll() {
        return orderMapper.toDto(orderRepository.findAllByOrderByCreatedAtDesc());
    }

    @Override
    @Transactional(readOnly = true)
    public OrderDto findById(Long id) {
        OrderEntity order = getOrderOrThrow(id);
        securityUtil.validateAccess(order.getUser().getId());
        return orderMapper.toDto(order);
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderDto> findByUserId(Long userId) {
        securityUtil.validateAccess(userId);
        getOrderOrThrow(userId);
        return orderRepository.findAllByUser_idOrderByCreatedAtDesc(userId).stream().map(orderMapper::toDto).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public OrderDto createOrder(OrderCreateDto createDto) {
        securityUtil.validateAccess(createDto.getUserId());
        UserEntity userId = getUserOrThrow(createDto.getUserId());
        OrderEntity order = new OrderEntity();
        order.setUser(userId);
        order.setNote(createDto.getNote());
        order.setStatus(OrderStatus.PENDING);
        if (createDto.getTableId() != null) {
            order.setTable(getTableOrThrow(createDto.getTableId()));
        }
        List<OrderItemEntity> orderItems = createDto.getItems().stream().map(item -> buildOrderItem(order, item)).toList();
        order.getItems().addAll(orderItems);
        return orderMapper.toDto(orderRepository.save(order));
    }

    @Override
    @Transactional
    public OrderDto updateOrder(Long id, OrderCreateDto updateDto) {
        OrderEntity order = getOrderOrThrow(id);
        securityUtil.validateAccess(order.getUser().getId());
        order.setNote(updateDto.getNote());
        if (updateDto.getTableId() != null) {order.setTable(getTableOrThrow(updateDto.getTableId()));}
        else order.setTable(null);
        order.getItems().clear();
        List<OrderItemEntity> newItems = updateDto.getItems().stream()
                .map(itemDto -> buildOrderItem(order, itemDto))
                .toList();
        order.getItems().addAll(newItems);
        return orderMapper.toDto(orderRepository.save(order));
    }

    private OrderItemEntity buildOrderItem(OrderEntity order, OrderCreateDto.OrderItemDto itemDto) {
        MenuEntity menu = getMenuOrThrow(itemDto.getMenuId());
        if (!Boolean.TRUE.equals(menu.getActive()))
        {
            throw new IllegalArgumentException("It is not active");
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
    public OrderDto updateStatus(Long id, OrderStatus status) {
        OrderEntity order = getOrderOrThrow(id);
        order.setStatus(status);
        return orderMapper.toDto(orderRepository.save(order));
    }

    @Override
    @Transactional
    public void deleteById(Long id) {
        OrderEntity order = getOrderOrThrow(id);
        securityUtil.validateAccess(order.getUser().getId());
        orderRepository.delete(order);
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

    private TableEntity getTableOrThrow(Long id) {
        return tableRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Table not found with id: " + id));
    }
}