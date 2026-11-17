package hu.unideb.inf.restaurant_manager.service;

import hu.unideb.inf.restaurant_manager.service.dto.LoginDto;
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
    void deleteById(Long id);
}