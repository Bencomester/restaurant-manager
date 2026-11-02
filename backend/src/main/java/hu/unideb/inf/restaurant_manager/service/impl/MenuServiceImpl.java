package hu.unideb.inf.restaurant_manager.service.impl;

import hu.unideb.inf.restaurant_manager.data.entity.MenuEntity;
import hu.unideb.inf.restaurant_manager.data.repository.MenuRepository;
import hu.unideb.inf.restaurant_manager.service.MenuService;
import hu.unideb.inf.restaurant_manager.service.dto.MenuResponseDto;
import hu.unideb.inf.restaurant_manager.service.dto.MenuResponseDto.MenuItemDto;
import hu.unideb.inf.restaurant_manager.service.dto.MenuSaveDto;
import hu.unideb.inf.restaurant_manager.service.mapper.MenuMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MenuServiceImpl implements MenuService {

    private final MenuRepository menuRepository;
    private final MenuMapper menuMapper;

    @Override
    @Transactional(readOnly = true)
    public List<MenuResponseDto> getCategorizedMenu() {
                return menuRepository.findAll().stream()
                .collect(Collectors.groupingBy(MenuEntity::getCategory))
                .entrySet().stream()
                .map(entry -> {
                    MenuResponseDto dto = new MenuResponseDto();
                    dto.setCategoryId(entry.getKey().getId());
                    dto.setCategoryName(entry.getKey().getName());
                    dto.setItems(menuMapper.toDto(entry.getValue()));
                    return dto;
                })
                .sorted(Comparator.comparingLong(MenuResponseDto::getCategoryId))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public MenuItemDto findById(Long id) {
        MenuEntity entity = menuRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Nem található menü elem ezzel az ID-val: " + id));
        return menuMapper.toDto(entity);
    }

    @Override
    @Transactional
    public MenuItemDto update(Long id, MenuSaveDto dto) {
        MenuEntity existingMenu = menuRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Menu item not found with id: " + id));
        existingMenu.setName(dto.getName());
        existingMenu.setPrice(dto.getPrice());
        existingMenu.setDescription(dto.getDescription());
        existingMenu.setImgUrl(dto.getImg());
        existingMenu.setActive(dto.isActive());
        MenuEntity updatedValues = menuMapper.toEntity(dto);
        existingMenu.setCategory(updatedValues.getCategory());
        existingMenu.setAllergens(updatedValues.getAllergens());
        return menuMapper.toDto(menuRepository.save(existingMenu));
    }


    @Override
    @Transactional
    public void deleteById(Long id) {
        if (!menuRepository.existsById(id)) {
            throw new IllegalArgumentException("Menu item not found with id: " + id);
        }
        menuRepository.deleteById(id);
    }

    @Override
    @Transactional
    public MenuItemDto save(MenuSaveDto saveDto) {
        MenuEntity menuEntity = menuMapper.toEntity(saveDto);
        menuEntity.setId(null);
        return menuMapper.toDto(menuRepository.save(menuEntity));
    }


}