package hu.unideb.inf.restaurant_manager.service.dto;

import hu.unideb.inf.restaurant_manager.data.enums.Role;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserDto {
    private Long id;
    private String username;
    private String name;
    private String email;
    private String phone;
    private Role role;
    private Long tableId;
    private Integer tableNumber;
}