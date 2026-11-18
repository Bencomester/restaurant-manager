package hu.unideb.inf.restaurant_manager.service.dto;

import hu.unideb.inf.restaurant_manager.data.enums.OrderStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderDto {
    private Long id;
    private Long userId;
    private String username;
    private Long tableId;
    private Integer tableNumber;
    private OrderStatus status;
    private String note;
    private Integer totalPrice;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<OrderItemDto> items;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OrderItemDto {
        private Long id;
        private Long menuId;
        private String menuName;
        private Integer amount;
        private Integer price;
    }
}
