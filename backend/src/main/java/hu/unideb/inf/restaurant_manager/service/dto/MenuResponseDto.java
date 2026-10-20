package hu.unideb.inf.restaurant_manager.service.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MenuResponseDto {
    private Long categoryId;
    private String categoryName;
    private List<MenuItemDto> items;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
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
