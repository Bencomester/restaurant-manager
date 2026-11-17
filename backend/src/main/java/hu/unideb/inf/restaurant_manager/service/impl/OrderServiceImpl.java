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
        // TODO: 1. Kérd le az összes rendelést időrend szerint csökkenő sorrendben az orderRepository.findAllByOrderByCreatedAtDesc() hívással.
        // TODO: 2. Alakítsd át a listát az orderMapper.toDto(...) segítségével, és add vissza.
        return List.of();
    }

    @Override
    @Transactional(readOnly = true)
    public OrderDto findById(Long id) {
        // TODO: 1. Keresd meg a rendelést a getOrderOrThrow(id) segédmetódussal.
        // TODO: 2. Ellenőrizd a jogosultságot a securityUtil.validateAccess(order.getUser().getId()) hívással (vendég csak a saját rendelését láthatja).
        // TODO: 3. Alakítsd át OrderDto-vá az orderMapper.toDto(...) segítségével, és add vissza.
        return null;
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderDto> findByUserId(Long userId) {
        // TODO: 1. Ellenőrizd a jogosultságot a securityUtil.validateAccess(userId) hívással.
        // TODO: 2. Ellenőrizd a getUserOrThrow(userId) segédmetódussal, hogy létezik-e a felhasználó.
        // TODO: 3. Kérd le a felhasználó rendeléseit az orderRepository.findAllByUser_idOrderByCreatedAtDesc(userId) metódussal,
        //          alakítsd át őket az orderMapper.toDto(...) segítségével, és add vissza.
        return List.of();
    }

    @Override
    @Transactional
    public OrderDto createOrder(OrderCreateDto createDto) {
        // TODO: 1. Ellenőrizd a jogosultságot a securityUtil.validateAccess(createDto.getUserId()) hívással (vendég csak saját nevében rendelhet).
        // TODO: 2. Keresd meg a rendelést leadó felhasználót a getUserOrThrow(createDto.getUserId()) segédmetódussal.
        // TODO: 3. Hozz létre egy új OrderEntity példányt, állítsd be rajta a user-t, a note-ot (createDto.getNote()),
        //          és a státuszt OrderStatus.PENDING-re.
        // TODO: 4. Ha a createDto.getTableId() nem null, keresd meg az asztalt a getTableOrThrow(createDto.getTableId()) segédmetódussal,
        //          és állítsd be az order.setTable(...) mezőbe.
        // TODO: 5. Alakítsd át a createDto.getItems() listát OrderItemEntity listává a buildOrderItem(order, itemDto) segédmetódussal,
        //          majd add hozzá őket a rendeléshez (order.getItems().addAll(orderItems)).
        // TODO: 6. Mentsd el a rendelést az orderRepository.save(order) metódussal, majd alakítsd át és add vissza az orderMapper.toDto(...) segítségével.
        return null;
    }

    @Override
    @Transactional
    public OrderDto updateOrder(Long id, OrderCreateDto updateDto) {
        // TODO: 1. Keresd meg a rendelést a getOrderOrThrow(id) segédmetódussal.
        // TODO: 2. Ellenőrizd a jogosultságot a securityUtil.validateAccess(order.getUser().getId()) hívással.
        // TODO: 3. Frissítsd a note mezőt, valamint a table mezőt (ha updateDto.getTableId() != null -> getTableOrThrow(...), különben null).
        // TODO: 4. Ürítsd ki a meglévő tételeket (order.getItems().clear()), majd töltsd fel az új tételekkel a buildOrderItem(...) segítségével.
        // TODO: 5. Mentsd el a rendelést az orderRepository.save(order) metódussal, és add vissza DTO-ként.
        return null;
    }

    private OrderItemEntity buildOrderItem(OrderEntity order, OrderCreateDto.OrderItemDto itemDto) {
        // TODO: 1. Keresd meg a MenuEntity-t a getMenuOrThrow(itemDto.getMenuId()) segédmetódussal.
        // TODO: 2. Ellenőrizd, hogy aktív-e: if (!Boolean.TRUE.equals(menu.getActive())) -> dobj IllegalArgumentException kivételt!
        // TODO: 3. Hozz létre egy új OrderItemEntity-t, állítsd be rajta az order-t, a menu-t, az amount-ot (itemDto.getAmount()),
        //          és a price-t az étel adatbázisban szereplő árára (menu.getPrice()), majd add vissza.
        return null;
    }

    @Override
    @Transactional
    public OrderDto updateStatus(Long id, OrderStatus status) {
        // TODO: 1. Keresd meg a rendelést a getOrderOrThrow(id) segédmetódussal.
        // TODO: 2. Állítsd be az új státuszt: order.setStatus(status).
        // TODO: 3. Mentsd el a rendelést az orderRepository.save(order) hívással, és add vissza az orderMapper.toDto(...) eredményét.
        return null;
    }

    @Override
    @Transactional
    public void deleteById(Long id) {
        // TODO: 1. Keresd meg a rendelést a getOrderOrThrow(id) segédmetódussal.
        // TODO: 2. Ellenőrizd a jogosultságot a securityUtil.validateAccess(order.getUser().getId()) hívással.
        // TODO: 3. Töröld a rendelést az orderRepository.delete(order) metódussal.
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