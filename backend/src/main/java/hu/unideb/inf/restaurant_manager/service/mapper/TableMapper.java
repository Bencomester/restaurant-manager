package hu.unideb.inf.restaurant_manager.service.mapper;

import hu.unideb.inf.restaurant_manager.data.entity.TableEntity;
import hu.unideb.inf.restaurant_manager.service.dto.TableDto;
import hu.unideb.inf.restaurant_manager.service.dto.TableSaveDto;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import java.util.List;

@Mapper(componentModel = "spring")
public interface TableMapper {

    @Mapping(target = "available", expression = "java(entity.getUser() == null)")
    @Mapping(target = "userId", source = "user.id")
    @Mapping(target = "username", source = "user.username")
    TableDto toDto(TableEntity entity);

    List<TableDto> toDto(List<TableEntity> entities);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "user", ignore = true)
    @Mapping(target = "orders", ignore = true)
    TableEntity toEntity(TableSaveDto dto);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "user", ignore = true)
    @Mapping(target = "orders", ignore = true)
    void updateEntityFromDto(TableSaveDto dto, @MappingTarget TableEntity entity);
}