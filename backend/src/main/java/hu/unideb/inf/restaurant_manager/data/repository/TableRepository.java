package hu.unideb.inf.restaurant_manager.data.repository;

import hu.unideb.inf.restaurant_manager.data.entity.TableEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TableRepository extends JpaRepository<TableEntity, Long> {
    Optional<TableEntity> findByNumber(Integer number);
    boolean existsByNumber(Integer number);
    List<TableEntity> findAllByOrderByNumberAsc();
}