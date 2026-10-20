package hu.unideb.inf.restaurant_manager.controller;

import hu.unideb.inf.restaurant_manager.service.CategoryService;
import hu.unideb.inf.restaurant_manager.service.dto.CategoryDto;
import hu.unideb.inf.restaurant_manager.service.dto.MenuResponseDto;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("api/menu/category")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;

    @GetMapping
    public List<CategoryDto> getAllCategories() {
        return categoryService.findAll();
    }

    @GetMapping("/{id}")
    public CategoryDto getCategory(@PathVariable Long id) {
        return categoryService.findById(id);
    }

    @GetMapping("/{id}/items")
    public MenuResponseDto getCategoryWithItems(@PathVariable Long id) {
        return categoryService.findCategoryWithItems(id);
    }

    @PostMapping
    public CategoryDto createCategory(@Valid @RequestBody CategoryDto dto) {
        return categoryService.save(dto);
    }

    @PutMapping("/{id}")
    public CategoryDto updateCategory(@PathVariable Long id, @Valid @RequestBody CategoryDto categoryDto) {
        return categoryService.update(id, categoryDto);
    }

    @DeleteMapping("/{id}")
    public void deleteCategory(@PathVariable Long id) {
        categoryService.deleteById(id);
    }
}
