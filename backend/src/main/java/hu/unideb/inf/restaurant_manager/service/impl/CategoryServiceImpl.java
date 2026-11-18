package hu.unideb.inf.restaurant_manager.service.impl;

import hu.unideb.inf.restaurant_manager.data.entity.CategoryEntity;
import hu.unideb.inf.restaurant_manager.data.repository.CategoryRepository;
import hu.unideb.inf.restaurant_manager.data.repository.MenuRepository;
import hu.unideb.inf.restaurant_manager.service.CategoryService;
import hu.unideb.inf.restaurant_manager.service.dto.CategoryDto;
import hu.unideb.inf.restaurant_manager.service.dto.MenuDto;
import hu.unideb.inf.restaurant_manager.service.mapper.CategoryMapper;
import hu.unideb.inf.restaurant_manager.service.mapper.MenuMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;
    private final CategoryMapper categoryMapper;
    private final MenuRepository menuRepository;
    private final MenuMapper menuMapper;

    @Override
    @Transactional(readOnly = true)
    public List<CategoryDto> findAll() {
        return categoryRepository.findAll().stream()
                .map(categoryMapper::toDto)
                .sorted(Comparator.comparingLong(CategoryDto::getId))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public CategoryDto findById(Long id) {
        return categoryMapper.toDto(getCategoryOrThrow(id));
    }

    @Override
    @Transactional(readOnly = true)
    public MenuDto findCategoryWithItems(Long id) {
        CategoryEntity category = getCategoryOrThrow(id);
        var itemDtos = menuMapper.toDto(menuRepository.findAllByCategory_id(id));
        return new MenuDto(category.getId(), category.getName(), itemDtos);
    }

    @Override
    @Transactional
    public CategoryDto save(CategoryDto categoryDto) {
        CategoryEntity entity = categoryMapper.toEntity(categoryDto);
        entity.setId(null);
        return categoryMapper.toDto(categoryRepository.save(entity));
    }

    @Override
    @Transactional
    public CategoryDto update(Long id, CategoryDto categoryDto) {
        CategoryEntity categoryEntity = getCategoryOrThrow(id);
        categoryEntity.setName(categoryDto.getName());
        return categoryMapper.toDto(categoryRepository.save(categoryEntity));
    }

    @Override
    @Transactional
    public void deleteById(Long id) {
        CategoryEntity categoryEntity = getCategoryOrThrow(id);
        categoryRepository.delete(categoryEntity);
    }

    private CategoryEntity getCategoryOrThrow(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Category not found with id: " + id));
    }
}