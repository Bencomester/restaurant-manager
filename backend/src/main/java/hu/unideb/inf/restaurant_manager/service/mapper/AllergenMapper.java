package hu.unideb.inf.restaurant_manager.service.mapper;

import hu.unideb.inf.restaurant_manager.data.entity.AllergenEntity;
import hu.unideb.inf.restaurant_manager.service.dto.AllergenDto;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface AllergenMapper {
    AllergenDto toDto(AllergenEntity entity);
    List<AllergenDto> toDto(List<AllergenEntity> entities);

    @Mapping(target = "menuItems", ignore = true)
    AllergenEntity toEntity(AllergenDto dto);
}
