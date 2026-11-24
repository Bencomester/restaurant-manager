package hu.unideb.inf.restaurant_manager.service;

import hu.unideb.inf.restaurant_manager.data.enums.Role;
import hu.unideb.inf.restaurant_manager.service.dto.LoginDto;
import hu.unideb.inf.restaurant_manager.service.dto.UserAdminUpdateDto;
import hu.unideb.inf.restaurant_manager.service.dto.UserDto;
import hu.unideb.inf.restaurant_manager.service.dto.UserSaveDto;

import java.util.List;

public interface UserService {
    UserDto login(LoginDto loginDto);
    UserDto getCurrentUser();
    List<UserDto> findAll();
    UserDto findById(Long id);
    UserDto register(UserSaveDto saveDto);
    UserDto update(Long id, UserSaveDto saveDto);
    UserDto adminUpdate(Long id, UserAdminUpdateDto updateDto);
    UserDto updateRole(Long id, Role role);
    void deleteById(Long id);
}