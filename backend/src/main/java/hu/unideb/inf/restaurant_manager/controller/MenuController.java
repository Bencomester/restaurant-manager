package hu.unideb.inf.restaurant_manager.controller;

import hu.unideb.inf.restaurant_manager.service.MenuService;
import hu.unideb.inf.restaurant_manager.service.dto.MenuResponseDto;
import hu.unideb.inf.restaurant_manager.service.dto.MenuResponseDto.MenuItemDto;
import hu.unideb.inf.restaurant_manager.service.dto.MenuSaveDto;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("api/menu")
@RequiredArgsConstructor
public class MenuController {

    private final MenuService menuService;

    @GetMapping
    public List<MenuResponseDto> getCategorizedMenu() {
        return menuService.getCategorizedMenu();
    }

    @GetMapping("/{id}")
    public MenuItemDto getMenuItem(@PathVariable Long id) {
        return menuService.findById(id);
    }

    @PostMapping
    public MenuItemDto createMenuItem(@Valid @RequestBody MenuSaveDto saveDto) {
        return menuService.save(saveDto);
    }

    @PutMapping("/{id}")
    public MenuItemDto updateMenu(@PathVariable Long id, @Valid @RequestBody MenuSaveDto saveDto) {
        return menuService.update(id, saveDto);
    }

    @DeleteMapping("/{id}")
    public void deleteMenu(@PathVariable Long id) {
        menuService.deleteById(id);
    }
}
