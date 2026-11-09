package hu.unideb.inf.restaurant_manager.service.mapper;

import hu.unideb.inf.restaurant_manager.data.entity.CategoryEntity;
import hu.unideb.inf.restaurant_manager.service.dto.CategoryDto;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface CategoryMapper {
    CategoryDto toDto(CategoryEntity entity);
    List<CategoryDto> toDto(List<CategoryEntity> entities);

    @Mapping(target = "menuItems", ignore = true)
    CategoryEntity toEntity(CategoryDto dto);
}
