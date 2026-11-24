package hu.unideb.inf.restaurant_manager.service;

import hu.unideb.inf.restaurant_manager.service.dto.TableDto;
import hu.unideb.inf.restaurant_manager.service.dto.TableSaveDto;

import java.util.List;

public interface TableService {
    List<TableDto> findAll();
    TableDto findById(Long id);
    TableDto save(TableSaveDto saveDto);
    TableDto update(Long id, TableSaveDto saveDto);
    TableDto selectTable(Long tableId);
    TableDto freeTable(Long tableId);
    void deleteById(Long id);
}