package hu.unideb.inf.restaurant_manager.service.mapper;

import hu.unideb.inf.restaurant_manager.data.entity.OrderEntity;
import hu.unideb.inf.restaurant_manager.data.entity.OrderItemEntity;
import hu.unideb.inf.restaurant_manager.service.dto.OrderDto;
import hu.unideb.inf.restaurant_manager.service.dto.OrderDto.OrderItemDto;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface OrderMapper {

    @Mapping(target = "userId", source = "user.id")
    @Mapping(target = "username", source = "user.username")
    @Mapping(target = "tableId", source = "table.id")
    @Mapping(target = "tableNumber", source = "table.number")
    @Mapping(target = "totalPrice", expression = "java(calculateTotalPrice(entity))")
    OrderDto toDto(OrderEntity entity);

    List<OrderDto> toDto(List<OrderEntity> entities);

    @Mapping(target = "menuId", source = "menu.id")
    @Mapping(target = "menuName", source = "menu.name")
    OrderItemDto toItemDto(OrderItemEntity item);

    default Integer calculateTotalPrice(OrderEntity entity) {
        if (entity.getItems() == null) {
            return 0;
        }
        return entity.getItems().stream()
                .mapToInt(item -> item.getPrice() * item.getAmount())
                .sum();
    }
}