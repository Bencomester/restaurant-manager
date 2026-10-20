package hu.unideb.inf.restaurant_manager.service;

import hu.unideb.inf.restaurant_manager.service.dto.MenuResponseDto;
import hu.unideb.inf.restaurant_manager.service.dto.MenuResponseDto.MenuItemDto;
import hu.unideb.inf.restaurant_manager.service.dto.MenuSaveDto;

import java.util.List;

public interface MenuService {
    List<MenuResponseDto> getCategorizedMenu();
    MenuItemDto findById(Long id);
    MenuItemDto save(MenuSaveDto saveDto);
    MenuItemDto update(Long id, MenuSaveDto saveDto);
    void deleteById(Long id);
}
