package hu.unideb.inf.restaurant_manager.service;

import hu.unideb.inf.restaurant_manager.service.dto.AllergenDto;

import java.util.List;

public interface AllergenService {
    List<AllergenDto> findAll();
    AllergenDto findById(Long id);
    AllergenDto save(AllergenDto allergenDto);
    AllergenDto update(Long id, AllergenDto allergenDto);
    void deleteById(Long id);
}
