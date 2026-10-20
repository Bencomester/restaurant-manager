package hu.unideb.inf.restaurant_manager.service.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AllergenDto {
    private Long id;

    @NotBlank(message = "Allergen name is required")
    private String name;
}
