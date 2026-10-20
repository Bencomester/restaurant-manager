package hu.unideb.inf.restaurant_manager.service.impl;

import hu.unideb.inf.restaurant_manager.data.repository.AllergenRepository;
import hu.unideb.inf.restaurant_manager.service.dto.AllergenDto;
import hu.unideb.inf.restaurant_manager.service.mapper.AllergenMapper;
import hu.unideb.inf.restaurant_manager.service.AllergenService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AllergenServiceImpl implements AllergenService {

    private final AllergenRepository allergenRepository;
    private final AllergenMapper allergenMapper;

    @Override
    @Transactional(readOnly = true)
    public List<AllergenDto> findAll() {
        // TODO: Fetch all allergens using allergenRepository.findAll() and map them using allergenMapper.toDto(...)
        return List.of();
    }

    @Override
    @Transactional(readOnly = true)
    public AllergenDto findById(Long id) {
        // TODO: Find allergen by id using allergenRepository.findById(id), map it with allergenMapper::toDto,
        //       or throw new IllegalArgumentException("No Allergen found with id: " + id)
        return null;
    }

    @Override
    @Transactional
    public AllergenDto save(AllergenDto allergenDto) {
        // TODO: Convert allergenDto to AllergenEntity using allergenMapper.toEntity(allergenDto),
        //       set id to null, save it with allergenRepository.save(...), and return allergenMapper.toDto(...)
        return null;
    }

    @Override
    @Transactional
    public AllergenDto update(Long id, AllergenDto allergenDto) {
        // TODO: Fetch existing AllergenEntity by id (or throw IllegalArgumentException),
        //       update its name, save it with allergenRepository.save(...), and return allergenMapper.toDto(...)
        return null;
    }

    @Override
    @Transactional
    public void deleteById(Long id) {
        // TODO: Check if allergen exists with allergenRepository.existsById(id) (throw IllegalArgumentException if not),
        //       then delete it using allergenRepository.deleteById(id)
    }
}
