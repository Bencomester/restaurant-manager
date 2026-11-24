package hu.unideb.inf.restaurant_manager.service.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TableDto {
    private Long id;
    private Integer number;
    private Integer capacity;
    private Boolean available;
    private Long userId;
    private String username;
}