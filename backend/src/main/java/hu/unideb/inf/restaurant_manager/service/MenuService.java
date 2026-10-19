package hu.unideb.inf.restaurant_manager.service;

import hu.unideb.inf.restaurant_manager.data.entity.MenuEntity;
import hu.unideb.inf.restaurant_manager.service.dto.MenuResponseDto;
import hu.unideb.inf.restaurant_manager.service.dto.MenuUpdateDto;

import java.util.List;

public interface MenuService {
    List<MenuResponseDto> getCategorizedMenu();
    MenuResponseDto.MenuItemDto getMenuItemById(Long id);
    void updateMenuItem(Long id, MenuUpdateDto updateDto);
    void deleteMenuItem(Long id);
    void addMenuItem(MenuEntity menuEntity);
}
