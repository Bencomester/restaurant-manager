package hu.unideb.inf.restaurant_manager.service.impl;

import hu.unideb.inf.restaurant_manager.data.entity.CategoryEntity;
import hu.unideb.inf.restaurant_manager.data.repository.CategoryRepository;
import hu.unideb.inf.restaurant_manager.data.repository.MenuRepository;
import hu.unideb.inf.restaurant_manager.service.CategoryService;
import hu.unideb.inf.restaurant_manager.service.dto.CategoryDto;
import hu.unideb.inf.restaurant_manager.service.dto.MenuResponseDto;
import hu.unideb.inf.restaurant_manager.service.mapper.CategoryMapper;
import hu.unideb.inf.restaurant_manager.service.mapper.MenuMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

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
        return categoryRepository.findAll().stream().map(categoryMapper::toDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public CategoryDto findById(Long id) {
        CategoryEntity entity = categoryRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("No category found with id " + id));
        return categoryMapper.toDto(entity);
    }

    @Override
    @Transactional(readOnly = true)
    public MenuResponseDto findCategoryWithItems(Long id) {
        CategoryEntity category = categoryRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Category not found with id: " + id));
        var itemDtos = menuRepository.findAllByCategory_id(id)
                .stream()
                .map(menuMapper::toDto)
                .toList();
        return new MenuResponseDto(category.getId(), category.getName(), itemDtos);
    }

    @Override
    @Transactional
    public CategoryDto save(CategoryDto categoryDto) {

        CategoryEntity entity = categoryMapper.toEntity(categoryDto);
        entity.setId(null);
        entity.setName(categoryDto.getName());
        categoryRepository.save(entity);
        return categoryMapper.toDto(entity);
    }

    @Override
    @Transactional
    public CategoryDto update(Long id, CategoryDto categoryDto) {
        CategoryEntity categoryEntity = categoryRepository.findById(id).orElseThrow(
                () -> new IllegalArgumentException("No category found with id " + id));
        categoryEntity.setName(categoryDto.getName());
        categoryEntity.setId(categoryDto.getId());
        categoryRepository.save(categoryEntity);
        return categoryMapper.toDto(categoryEntity);
    }

    @Override
    @Transactional
    public void deleteById(Long id) {
        if (!categoryRepository.existsById(id)) {
            throw new IllegalArgumentException("Category with id=" + id + " does not exist");
        }
        else  {
            categoryRepository.deleteById(id);
        }
    }
}
