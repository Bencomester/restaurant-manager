package hu.unideb.inf.restaurant_manager.data.repository;

import hu.unideb.inf.restaurant_manager.data.entity.OrderEntity;
import hu.unideb.inf.restaurant_manager.data.enums.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Set;

@Repository
public interface OrderRepository extends JpaRepository<OrderEntity, Long> {
    List<OrderEntity> findAllByUser_idOrderByCreatedAtDesc(Long userId);
    List<OrderEntity> findAllByStatusOrderByCreatedAtAsc(OrderStatus status);
    List<OrderEntity> findAllByStatusInOrderByCreatedAtAscIdAsc(Collection<OrderStatus> statuses);
    List<OrderEntity> findAllByTable_IdOrderByCreatedAtDescIdDesc(Long tableId);
    List<OrderEntity> findAllByOrderByCreatedAtDesc();
    boolean existsByTable_Id(Long tableId);
    boolean existsByTable_IdAndStatusIn(Long tableId, Collection<OrderStatus> statuses);
    boolean existsByUser_idAndStatusIn(Long id, Set<OrderStatus> orderStatuses);
}