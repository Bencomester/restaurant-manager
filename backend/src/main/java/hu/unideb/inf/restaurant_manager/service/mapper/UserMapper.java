package hu.unideb.inf.restaurant_manager.service.mapper;

import hu.unideb.inf.restaurant_manager.data.entity.UserEntity;
import hu.unideb.inf.restaurant_manager.service.dto.UserAdminUpdateDto;
import hu.unideb.inf.restaurant_manager.service.dto.UserDto;
import hu.unideb.inf.restaurant_manager.service.dto.UserSaveDto;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import java.util.List;

@Mapper(componentModel = "spring")
public interface UserMapper {

    @Mapping(target = "tableId", source = "table.id")
    @Mapping(target = "tableNumber", source = "table.number")
    UserDto toDto(UserEntity entity);

    List<UserDto> toDto(List<UserEntity> entities);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "role", ignore = true)
    @Mapping(target = "table", ignore = true)
    @Mapping(target = "orders", ignore = true)
    @Mapping(target = "authorities", ignore = true)
    UserEntity toEntity(UserSaveDto dto);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "password", ignore = true)
    @Mapping(target = "table", ignore = true)
    @Mapping(target = "orders", ignore = true)
    @Mapping(target = "authorities", ignore = true)
    void updateEntityFromAdminDto(UserAdminUpdateDto dto, @MappingTarget UserEntity entity);
}