package hu.unideb.inf.restaurant_manager.service.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.util.Set;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MenuSaveDto {
    @NotBlank(message = "Name is required")
    private String name;

    @NotNull(message = "Price is required")
    @Min(value = 0, message = "Price cannot be negative")
    private Integer price;

    private String description;
    private String img;

    @NotNull(message = "Item active status is required")
    private Boolean active = true;

    @NotNull(message = "Category ID is required")
    private Long categoryId;

    private Set<Long> allergenIds;
}
