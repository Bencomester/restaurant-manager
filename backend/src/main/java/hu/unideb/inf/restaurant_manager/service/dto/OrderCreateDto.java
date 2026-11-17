package hu.unideb.inf.restaurant_manager.service.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderCreateDto {

    @NotNull(message = "User ID is required")
    private Long userId;

    // TODO: make table ID mandatory
    // @NotNull(message = "Table ID is required")
    private Long tableId;

    private String note;

    @NotEmpty(message = "Order must contain at least one item")
    private List<@Valid OrderItemDto> items;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OrderItemDto {

        @NotNull(message = "Menu ID is required")
        private Long menuId;

        @NotNull(message = "Amount is required")
        @Min(value = 1, message = "Amount must be at least 1")
        private Integer amount;
    }
}
