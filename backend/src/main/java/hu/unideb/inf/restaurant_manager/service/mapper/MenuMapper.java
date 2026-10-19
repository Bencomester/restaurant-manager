package hu.unideb.inf.restaurant_manager.service.mapper;

import hu.unideb.inf.restaurant_manager.data.entity.MenuEntity;
import hu.unideb.inf.restaurant_manager.service.dto.MenuResponseDto;
import hu.unideb.inf.restaurant_manager.service.dto.MenuResponseDto.MenuItemDto;
import org.mapstruct.Mapper;

import java.util.List;

@Mapper(componentModel = "spring")
public interface MenuMapper {
    MenuItemDto toDto(MenuEntity menu);

    List<MenuItemDto> toDto(List<MenuEntity> menu);

    MenuEntity toEntity(MenuItemDto menuDto);

    List<MenuEntity> toEntity(List<MenuItemDto> menuDto);

    MenuEntity toEntity(MenuResponseDto menuResponseDto);
}
