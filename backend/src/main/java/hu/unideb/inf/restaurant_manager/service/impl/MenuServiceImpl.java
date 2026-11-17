package hu.unideb.inf.restaurant_manager.service.impl;

import hu.unideb.inf.restaurant_manager.data.entity.MenuEntity;
import hu.unideb.inf.restaurant_manager.data.repository.MenuRepository;
import hu.unideb.inf.restaurant_manager.service.MenuService;
import hu.unideb.inf.restaurant_manager.service.dto.MenuDto;
import hu.unideb.inf.restaurant_manager.service.dto.MenuDto.MenuItemDto;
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
    public List<MenuDto> getCategorizedMenu() {
        return menuRepository.findAll().stream()
                .collect(Collectors.groupingBy(MenuEntity::getCategory))
                .entrySet().stream()
                .map(entry -> new MenuDto(
                        entry.getKey().getId(),
                        entry.getKey().getName(),
                        menuMapper.toDto(entry.getValue())
                ))
                .sorted(Comparator.comparingLong(MenuDto::getCategoryId))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public MenuItemDto findById(Long id) {
        return menuMapper.toDto(getMenuOrThrow(id));
    }

    @Override
    @Transactional
    public MenuItemDto save(MenuSaveDto saveDto) {
        MenuEntity menuEntity = menuMapper.toEntity(saveDto);
        return menuMapper.toDto(menuRepository.save(menuEntity));
    }

    @Override
    @Transactional
    public MenuItemDto update(Long id, MenuSaveDto dto) {
        MenuEntity existingMenu = getMenuOrThrow(id);
        menuMapper.updateEntityFromDto(dto, existingMenu);
        return menuMapper.toDto(menuRepository.save(existingMenu));
    }

    @Override
    @Transactional
    public void deleteById(Long id) {
        MenuEntity existingMenu = getMenuOrThrow(id);
        menuRepository.delete(existingMenu);
    }

    private MenuEntity getMenuOrThrow(Long id) {
        return menuRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Menu item not found with id: " + id));
    }
}