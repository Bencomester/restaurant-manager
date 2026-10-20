package hu.unideb.inf.restaurant_manager.service.impl;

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
        // TODO: Fetch all categories using categoryRepository.findAll() and map them using categoryMapper.toDto(...)
        return List.of();
    }

    @Override
    @Transactional(readOnly = true)
    public CategoryDto findById(Long id) {
        // TODO: Find category by id using categoryRepository.findById(id), map it with categoryMapper::toDto,
        //       or throw new IllegalArgumentException("No Category found with id: " + id)
        return null;
    }

    @Override
    @Transactional(readOnly = true)
    public MenuResponseDto findCategoryWithItems(Long id) {
        // TODO: 1. Fetch CategoryEntity by id (or throw IllegalArgumentException)
        //       2. Fetch all menu items in this category using menuRepository.findAllByCategory_id(id) and map them with menuMapper.toDto(...)
        //       3. Return a new MenuResponseDto(category.getId(), category.getName(), itemDtos)
        return null;
    }

    @Override
    @Transactional
    public CategoryDto save(CategoryDto categoryDto) {
        // TODO: Convert categoryDto to CategoryEntity using categoryMapper.toEntity(categoryDto),
        //       set id to null, save it with categoryRepository.save(...), and return categoryMapper.toDto(...)
        return null;
    }

    @Override
    @Transactional
    public CategoryDto update(Long id, CategoryDto categoryDto) {
        // TODO: Fetch existing CategoryEntity by id (or throw IllegalArgumentException),
        //       update its name, save it with categoryRepository.save(...), and return categoryMapper.toDto(...)
        return null;
    }

    @Override
    @Transactional
    public void deleteById(Long id) {
        // TODO: Check if category exists with categoryRepository.existsById(id) (throw IllegalArgumentException if not),
        //       then delete it using categoryRepository.deleteById(id)
    }
}
