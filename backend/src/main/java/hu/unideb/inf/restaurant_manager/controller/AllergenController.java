package hu.unideb.inf.restaurant_manager.controller;

import hu.unideb.inf.restaurant_manager.service.dto.AllergenDto;
import hu.unideb.inf.restaurant_manager.service.AllergenService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("api/menu/allergen")
@RequiredArgsConstructor
public class AllergenController {

    private final AllergenService allergenService;

    @GetMapping
    public List<AllergenDto> getAllAllergens() {
        return allergenService.findAll();
    }

    @GetMapping("/{id}")
    public AllergenDto getAllergen(@PathVariable Long id) {
        return allergenService.findById(id);
    }

    @PostMapping
    public AllergenDto createAllergen(@Valid @RequestBody AllergenDto allergenDto) {
        return allergenService.save(allergenDto);
    }

    @PutMapping("/{id}")
    public AllergenDto updateAllergen(@PathVariable Long id, @Valid @RequestBody AllergenDto allergenDto) {
        return allergenService.update(id, allergenDto);
    }

    @DeleteMapping("/{id}")
    public void deleteAllergen(@PathVariable Long id) {
        allergenService.deleteById(id);
    }
}
