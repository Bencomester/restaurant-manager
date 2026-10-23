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
import java.util.stream.Collectors;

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
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public AllergenDto findById(Long id) {
        // TODO: Find allergen by id using allergenRepository.findById(id), map it with allergenMapper::toDto,
        //       or throw new IllegalArgumentException("No Allergen found with id: " + id)
        AllergenEntity entity = allergenRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("No Allergen found with id " + id));
        return allergenMapper.toDto(entity);
    }

    @Override
    @Transactional
    public AllergenDto save(AllergenDto allergenDto) {
        AllergenEntity entity = allergenMapper.toEntity(allergenDto);
        entity.setId(null);
        AllergenEntity savedEntity = allergenRepository.save(entity);
        return allergenMapper.toDto(savedEntity);
    }

    @Override
    @Transactional
    public AllergenDto update(Long id, AllergenDto allergenDto) {
        AllergenEntity entity = allergenRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Allergen not found with id: " + id));
        entity.setName(allergenDto.getName());
        return allergenMapper.toDto(entity);
    }

    @Override
    @Transactional
    public void deleteById(Long id) {
        // TODO: Check if allergen exists with allergenRepository.existsById(id) (throw IllegalArgumentException if not),
        //       then delete it using allergenRepository.deleteById(id)
        if (!allergenRepository.existsById(id)) {
            throw new IllegalArgumentException("No Allergen found with id " + id);
        }
        allergenRepository.deleteById(id);
    }
}
