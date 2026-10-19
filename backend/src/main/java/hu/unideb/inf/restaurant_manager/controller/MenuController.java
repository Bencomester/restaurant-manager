package hu.unideb.inf.restaurant_manager.controller;

import hu.unideb.inf.restaurant_manager.data.entity.CategoryEntity;
import hu.unideb.inf.restaurant_manager.data.entity.MenuEntity;
import hu.unideb.inf.restaurant_manager.service.MenuService;
import hu.unideb.inf.restaurant_manager.service.dto.AllergenDto;
import hu.unideb.inf.restaurant_manager.service.dto.MenuResponseDto;
import hu.unideb.inf.restaurant_manager.service.dto.MenuUpdateDto;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.function.Supplier;

@RestController
@RequestMapping("api/menu")
@RequiredArgsConstructor
public class MenuController {

    private final MenuService menuService;

    @GetMapping
    public ResponseEntity<Map<String, Object>> getMenu() {
        return executeWithErrorHandling(menuService::getCategorizedMenu);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Object> getMenuItemById(@PathVariable Long id) {
        return ResponseEntity.ok(menuService.getMenuItemById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> updateMenu(@PathVariable Long id, @RequestBody MenuUpdateDto updateDto) {
        return executeWithErrorHandling(
                () -> {
                    menuService.updateMenuItem(id, updateDto);
                    return "Menu updated successfully";
                }
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteMenu(@PathVariable Long id) {
        return executeWithErrorHandling(
                () -> {
                    menuService.deleteMenuItem(id);
                    return "Menu item deleted successfully";
                }
        );
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> addMenu(@RequestBody MenuEntity menuEntity) {
        return executeWithErrorHandling(
                () -> {
                    menuService.addMenuItem(menuEntity);
                    return "Menu added successfully";
                }
        );
    }

    /**
     * Universal function with build in try-catch and JSON structure.
     * @param action lambda function returning the data object of the success response
     * @return the {@code ResponseEntity} that the endpoint can directly respond with
     */
    private ResponseEntity<Map<String, Object>> executeWithErrorHandling(Supplier<Object> action) {
        Map<String, Object> response = new HashMap<>();
        try {
            Object result = action.get();

            response.put("success", true);
            response.put("data", result);
            response.put("error", null);

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            response.put("success", false);
            response.put("data", null);

            Map<String, String> errorDetails = new HashMap<>();
            errorDetails.put("code", "INTERNAL_SERVER_ERROR");
            errorDetails.put("message", e.getMessage());
            response.put("error", errorDetails);

            return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}
