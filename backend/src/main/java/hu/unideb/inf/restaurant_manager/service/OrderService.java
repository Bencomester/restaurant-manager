package hu.unideb.inf.restaurant_manager.service;

import hu.unideb.inf.restaurant_manager.data.enums.OrderStatus;
import hu.unideb.inf.restaurant_manager.service.dto.OrderCreateDto;
import hu.unideb.inf.restaurant_manager.service.dto.OrderDto;

import java.util.List;

public interface OrderService {
    List<OrderDto> findAll();
    List<OrderDto> findKitchenOrders();
    List<OrderDto> findByTableId(Long tableId);
    OrderDto findById(Long id);
    List<OrderDto> findByUserId(Long userId);
    OrderDto createOrder(OrderCreateDto createDto);
    OrderDto updateOrder(Long id, OrderCreateDto updateDto);
    OrderDto updateStatus(Long id, OrderStatus status);
    void deleteById(Long id);
}