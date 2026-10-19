package hu.unideb.inf.restaurant_manager.service.impl;

import hu.unideb.inf.restaurant_manager.data.repository.MenuRepository;
import hu.unideb.inf.restaurant_manager.service.MenuService;
import hu.unideb.inf.restaurant_manager.service.dto.MenuResponseDto;
import hu.unideb.inf.restaurant_manager.service.mapper.MenuMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MenuServiceImpl implements MenuService {

    private final MenuRepository menuRepository;
    private final MenuMapper menuMapper;

    @Override
    public List<MenuResponseDto> getCategorizedMenu() {
        // TODO: Fetch menu from repository, map them to DTOs, and group them by category (use stream pipelines wherever possible)
        // GET /api/menu endpoint JSON formátuma szerint (Agree on a JSON format #1), egy stream pipeline-al megoldható :-)
        return List.of();

    }

    @Override
    public void updateMenuItem(Long id, Object updateDto) {
        // TODO: Find menu entity, apply updates, then save back to repository (convert to MenuEntity first)
        menuRepository.save(null);
    }

    @Override
    public void deleteMenuItem(Long id) {
        // TODO: Delete menu item with the corresponding id
        // pl.: menuRepository::deleteById
    }
}
