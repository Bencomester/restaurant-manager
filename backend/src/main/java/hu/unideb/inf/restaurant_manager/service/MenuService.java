package hu.unideb.inf.restaurant_manager.service;

import hu.unideb.inf.restaurant_manager.service.dto.MenuResponseDto;

import java.util.List;

public interface MenuService {
    List<MenuResponseDto> getCategorizedMenu();

    void updateMenuItem(Long id, Object updateDto);

    void deleteMenuItem(Long id);
}
