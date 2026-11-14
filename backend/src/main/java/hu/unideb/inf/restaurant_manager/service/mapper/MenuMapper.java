package hu.unideb.inf.restaurant_manager.service.mapper;

import hu.unideb.inf.restaurant_manager.data.entity.AllergenEntity;
import hu.unideb.inf.restaurant_manager.data.entity.MenuEntity;
import hu.unideb.inf.restaurant_manager.data.repository.AllergenRepository;
import hu.unideb.inf.restaurant_manager.data.repository.CategoryRepository;
import hu.unideb.inf.restaurant_manager.service.dto.MenuDto.MenuItemDto;
import hu.unideb.inf.restaurant_manager.service.dto.MenuSaveDto;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Mapper(componentModel = "spring", uses = {CategoryMapper.class, AllergenMapper.class})
public abstract class MenuMapper {

    @Autowired
    protected CategoryRepository categoryRepository;

    @Autowired
    protected AllergenRepository allergenRepository;

    @Mapping(target = "img", source = "imgUrl")
    public abstract MenuItemDto toDto(MenuEntity menu);

    public abstract List<MenuItemDto> toDto(List<MenuEntity> menu);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "imgUrl", source = "img")
    @Mapping(target = "category", expression = "java(categoryRepository.findById(menuDto.getCategoryId()).orElseThrow(() -> new IllegalArgumentException(\"Category not found with id: \" + menuDto.getCategoryId())))")
    @Mapping(target = "allergens", expression = "java(mapAllergens(menuDto.getAllergenIds()))")
    public abstract MenuEntity toEntity(MenuSaveDto menuDto);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "imgUrl", source = "img")
    @Mapping(target = "category", expression = "java(categoryRepository.findById(menuDto.getCategoryId()).orElseThrow(() -> new IllegalArgumentException(\"Category not found with id: \" + menuDto.getCategoryId())))")
    @Mapping(target = "allergens", expression = "java(mapAllergens(menuDto.getAllergenIds()))")
    public abstract void updateEntityFromDto(MenuSaveDto menuDto, @MappingTarget MenuEntity entity);

    public abstract List<MenuEntity> toEntity(List<MenuSaveDto> menuDto);

    protected Set<AllergenEntity> mapAllergens(Set<Long> allergenIds) {
        if (allergenIds == null || allergenIds.isEmpty()) {
            return new HashSet<>();
        }
        return new HashSet<>(allergenRepository.findAllById(allergenIds));
    }
}