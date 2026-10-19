package hu.unideb.inf.restaurant_manager.service.impl;

import hu.unideb.inf.restaurant_manager.data.entity.MenuEntity;
import hu.unideb.inf.restaurant_manager.data.repository.MenuRepository;
import hu.unideb.inf.restaurant_manager.service.MenuService;
import hu.unideb.inf.restaurant_manager.service.dto.MenuResponseDto;
import hu.unideb.inf.restaurant_manager.service.dto.MenuUpdateDto;
import hu.unideb.inf.restaurant_manager.service.mapper.MenuMapper;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MenuServiceImpl implements MenuService {

    private final MenuRepository menuRepository;
    private final MenuMapper menuMapper;

    @Override
    public List<MenuResponseDto> getCategorizedMenu() {
        // TODO: Fetch menu from repository, map them to DTOs, and group them by category (use stream pipelines wherever possible)
        // GET /api/menu endpoint JSON formátuma szerint (Agree on a JSON format #1), egy stream pipeline-al megoldható :-)
        List<MenuEntity> allMenuItems = menuRepository.findAll();

        return allMenuItems.stream()
                .collect(Collectors.groupingBy(MenuEntity::getCategory))
                .entrySet().stream()
                .map(entry -> {
                    MenuResponseDto dto = new MenuResponseDto();
                    dto.setCategoryId(entry.getKey().getId());
                    dto.setCategoryName(entry.getKey().getName());
                    var itemDtos = entry.getValue().stream()
                            .map(menuMapper::toDto)
                            .toList();
                    dto.setItems(itemDtos);
                    return dto;
                })
                .toList();
    }

    @Override
    @Transactional
    public MenuResponseDto.MenuItemDto getMenuItemById(Long id) {
        MenuEntity entity = menuRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Nem található menü elem ezzel az ID-val: " + id));
        return menuMapper.toDto(entity);
    }

    @Override
    @Transactional
    public void updateMenuItem(@PathVariable Long id, MenuUpdateDto updateDto) {
        // TODO: Find menu entity, apply updates, then save back to repository (convert to MenuEntity first)
        MenuEntity existingMenu = menuRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Menu item not found with id: " + id));
        existingMenu.setName(updateDto.getName());
        existingMenu.setPrice(updateDto.getPrice());
        existingMenu.setDescription(updateDto.getDescription());
        existingMenu.setActive(updateDto.isActive());
        menuRepository.save(existingMenu);
    }


    @Override
    public void deleteMenuItem(@PathVariable Long id) {
        // TODO: Delete menu item with the corresponding id
        // pl.: menuRepository::deleteById
        if (!menuRepository.existsById(id)) {
            throw new RuntimeException("Menu item not found with id: " + id);
        }
        menuRepository.deleteById(id);
    }

    @Override
    public void addMenuItem(MenuEntity menuEntity) {
        if (menuRepository.existsById(menuEntity.getId())) {
            throw new RuntimeException("Menu item exists with id: " + menuEntity.getId());
        }
        menuRepository.save(menuEntity);
    }


}
