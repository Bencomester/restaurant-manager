package hu.unideb.inf.restaurant_manager.service;


import hu.unideb.inf.restaurant_manager.service.dto.CategoryDto;
import hu.unideb.inf.restaurant_manager.service.dto.MenuDto;

import java.util.List;

public interface CategoryService {
    List<CategoryDto> findAll();
    CategoryDto findById(Long id);
    MenuDto findCategoryWithItems(Long id);
    CategoryDto save(CategoryDto categoryDto);
    CategoryDto update(Long id, CategoryDto categoryDto);
    void deleteById(Long id);
}
