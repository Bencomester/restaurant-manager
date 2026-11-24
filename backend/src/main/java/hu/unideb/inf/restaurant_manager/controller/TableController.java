package hu.unideb.inf.restaurant_manager.controller;

import hu.unideb.inf.restaurant_manager.service.TableService;
import hu.unideb.inf.restaurant_manager.service.dto.TableDto;
import hu.unideb.inf.restaurant_manager.service.dto.TableSaveDto;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("api/table")
@RequiredArgsConstructor
public class TableController {

    private final TableService tableService;

    @GetMapping
    public List<TableDto> getAllTables() {
        return tableService.findAll();
    }

    @GetMapping("/{id}")
    public TableDto getTableById(@PathVariable Long id) {
        return tableService.findById(id);
    }

    @PostMapping
    public TableDto createTable(@Valid @RequestBody TableSaveDto saveDto) {
        return tableService.save(saveDto);
    }

    @PutMapping("/{id}")
    public TableDto updateTable(@PathVariable Long id, @Valid @RequestBody TableSaveDto saveDto) {
        return tableService.update(id, saveDto);
    }

    @PostMapping("/{id}/select")
    public TableDto selectTable(@PathVariable Long id) {
        return tableService.selectTable(id);
    }

    @PostMapping("/{id}/free")
    public TableDto freeTable(@PathVariable Long id) {
        return tableService.freeTable(id);
    }

    @DeleteMapping("/{id}")
    public void deleteTable(@PathVariable Long id) {
        tableService.deleteById(id);
    }
}