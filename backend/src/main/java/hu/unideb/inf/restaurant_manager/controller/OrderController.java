package hu.unideb.inf.restaurant_manager.controller;

import hu.unideb.inf.restaurant_manager.data.enums.OrderStatus;
import hu.unideb.inf.restaurant_manager.service.OrderService;
import hu.unideb.inf.restaurant_manager.service.dto.OrderCreateDto;
import hu.unideb.inf.restaurant_manager.service.dto.OrderDto;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping({"api/order"})
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @GetMapping("/all")
    public List<OrderDto> getAllOrders() {
        return orderService.findAll();
    }

    @GetMapping("/kitchen")
    public List<OrderDto> getKitchenOrders() {
        return orderService.findKitchenOrders();
    }

    @GetMapping("/table/{tableId}")
    public List<OrderDto> getOrdersByTable(@PathVariable Long tableId) {
        return orderService.findByTableId(tableId);
    }

    @GetMapping("/{id}")
    public OrderDto getOrderById(@PathVariable Long id) {
        return orderService.findById(id);
    }

    @GetMapping("/user/{userId}")
    public List<OrderDto> getOrdersByUser(@PathVariable Long userId) {
        return orderService.findByUserId(userId);
    }

    @PostMapping
    public OrderDto createOrder(@Valid @RequestBody OrderCreateDto createDto) {
        return orderService.createOrder(createDto);
    }

    @PutMapping("/{id}")
    public OrderDto updateOrder(@PathVariable Long id, @Valid @RequestBody OrderCreateDto updateDto) {
        return orderService.updateOrder(id, updateDto);
    }

    @PatchMapping("/{id}/status")
    public OrderDto updateOrderStatus(@PathVariable Long id, @RequestParam OrderStatus status) {
        return orderService.updateStatus(id, status);
    }

    @DeleteMapping("/{id}")
    public void deleteOrder(@PathVariable Long id) {
        orderService.deleteById(id);
    }
}