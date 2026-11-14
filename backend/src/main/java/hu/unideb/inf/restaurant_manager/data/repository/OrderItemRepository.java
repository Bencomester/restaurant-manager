package hu.unideb.inf.restaurant_manager.data.repository;

import hu.unideb.inf.restaurant_manager.data.entity.OrderItemEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface OrderItemRepository extends JpaRepository<OrderItemEntity, Long> {
}
