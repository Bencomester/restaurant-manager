package hu.unideb.inf.restaurant_manager.service.impl;

import hu.unideb.inf.restaurant_manager.config.SecurityUtil;
import hu.unideb.inf.restaurant_manager.data.entity.TableEntity;
import hu.unideb.inf.restaurant_manager.data.entity.UserEntity;
import hu.unideb.inf.restaurant_manager.data.enums.OrderStatus;
import hu.unideb.inf.restaurant_manager.data.enums.Role;
import hu.unideb.inf.restaurant_manager.data.repository.OrderRepository;
import hu.unideb.inf.restaurant_manager.data.repository.TableRepository;
import hu.unideb.inf.restaurant_manager.data.repository.UserRepository;
import hu.unideb.inf.restaurant_manager.service.TableService;
import hu.unideb.inf.restaurant_manager.service.dto.TableDto;
import hu.unideb.inf.restaurant_manager.service.dto.TableSaveDto;
import hu.unideb.inf.restaurant_manager.service.mapper.TableMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TableServiceImpl implements TableService {

    private final TableRepository tableRepository;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final TableMapper tableMapper;
    private final SecurityUtil securityUtil;

    @Override
    @Transactional(readOnly = true)
    public List<TableDto> findAll() {
        return tableRepository.findAllByOrderByNumberAsc().stream().map(tableMapper::toDto).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public TableDto findById(Long id) {
        return tableMapper.toDto(getTableOrThrow(id));
    }

    @Override
    @Transactional
    public TableDto save(TableSaveDto saveDto) {
        if (tableRepository.existsByNumber(saveDto.getNumber())) {
            throw new IllegalArgumentException("Table already exists with number: " + saveDto.getNumber());
        }
        TableEntity entity = tableMapper.toEntity(saveDto);
        return tableMapper.toDto(tableRepository.save(entity));
    }

    @Override
    @Transactional
    public TableDto update(Long id, TableSaveDto saveDto) {
        TableEntity entity = getTableOrThrow(id);
        if (!entity.getNumber().equals(saveDto.getNumber()) && tableRepository.existsByNumber(saveDto.getNumber())) {
            throw new IllegalArgumentException("Table already exists with number: " + saveDto.getNumber());
        }
        tableMapper.updateEntityFromDto(saveDto, entity);
        return tableMapper.toDto(tableRepository.save(entity));
    }

    @Override
    @Transactional
    public TableDto selectTable(Long tableId) {
        UserEntity user = securityUtil.getCurrentUser();
        if (user.getTable() != null) {
            throw new IllegalArgumentException("User already has a selected table: " + user.getTable().getNumber());
        }

        TableEntity table = getTableOrThrow(tableId);
        if (table.getUser() != null) {
            throw new IllegalArgumentException("Table " + table.getNumber() + " is already occupied");
        }

        user.setTable(table);
        table.setUser(user);
        userRepository.save(user);
        return tableMapper.toDto(table);
    }

    @Override
    @Transactional
    @PreAuthorize("hasAnyRole('WAITER', 'ADMIN') or @securityUtil.isTableOwner(#tableId)")
    public TableDto freeTable(Long tableId) {
        TableEntity table = getTableOrThrow(tableId);
        UserEntity currentUser = securityUtil.getCurrentUser();

        if (currentUser.getRole() == Role.GUEST
                && orderRepository.existsByTable_IdAndStatusIn(tableId, OrderStatus.activeStatuses())) {
            throw new IllegalArgumentException("Cannot free table while an order is still active");
        }

        UserEntity seatedUser = table.getUser();
        if (seatedUser != null) {
            seatedUser.setTable(null);
            userRepository.save(seatedUser);
        }
        table.setUser(null);
        return tableMapper.toDto(table);
    }

    @Override
    @Transactional
    public void deleteById(Long id) {
        TableEntity table = getTableOrThrow(id);
        if (table.getUser() != null) {
            throw new IllegalArgumentException("Cannot delete table while it is occupied");
        }
        if (orderRepository.existsByTable_Id(id)) {
            throw new IllegalArgumentException("Cannot delete table with existing orders");
        }
        tableRepository.delete(table);
    }

    private TableEntity getTableOrThrow(Long id) {
        return tableRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Table not found with id: " + id));
    }
}