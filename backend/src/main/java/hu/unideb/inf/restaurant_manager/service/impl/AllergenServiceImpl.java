package hu.unideb.inf.restaurant_manager.service.impl;

import hu.unideb.inf.restaurant_manager.data.entity.AllergenEntity;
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
        return allergenRepository.findAll()
                .stream()
                .map(allergenMapper::toDto)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public AllergenDto findById(Long id) {
        AllergenEntity entity = allergenRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("No Allergen found with id " + id));
        return allergenMapper.toDto(entity);
    }

    @Override
    @Transactional
    public AllergenDto save(AllergenDto allergenDto) {
        AllergenEntity entity = allergenMapper.toEntity(allergenDto);
        entity.setId(null);
        return allergenMapper.toDto(allergenRepository.save(entity));
    }

    @Override
    @Transactional
    public AllergenDto update(Long id, AllergenDto allergenDto) {
        AllergenEntity entity = allergenRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Allergen not found with id: " + id));
        entity.setName(allergenDto.getName());
        return allergenMapper.toDto(allergenRepository.save(entity));
    }

    @Override
    @Transactional
    public void deleteById(Long id) {
        if (!allergenRepository.existsById(id)) {
            throw new IllegalArgumentException("No Allergen found with id " + id);
        }
        allergenRepository.deleteById(id);
    }
}
