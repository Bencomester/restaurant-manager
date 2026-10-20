package hu.unideb.inf.restaurant_manager.data.repository;

import hu.unideb.inf.restaurant_manager.data.entity.MenuEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MenuRepository extends JpaRepository<MenuEntity, Long> {
    List<MenuEntity> findAllByCategory_id(Long categoryId);
}
