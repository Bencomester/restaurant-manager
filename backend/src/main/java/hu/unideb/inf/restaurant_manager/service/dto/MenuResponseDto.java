package hu.unideb.inf.restaurant_manager.service.dto;

import lombok.Data;

import java.util.ArrayList;
import java.util.List;

@Data
public class MenuResponseDto {
    private Long categoryId;
    private String categoryName;
    private List<MenuItemDto> items;

    @Data
    public static class MenuItemDto {
        private Long id;
        private String name;
        private Integer price;
        private String description;
        private String img;
        private Boolean active;
        private List<AllergenDto> allergens;
    }
}
