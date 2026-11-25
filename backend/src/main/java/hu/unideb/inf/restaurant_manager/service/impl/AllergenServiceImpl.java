package hu.unideb.inf.restaurant_manager.service.impl;

import hu.unideb.inf.restaurant_manager.data.entity.AllergenEntity;
import hu.unideb.inf.restaurant_manager.data.repository.AllergenRepository;
import hu.unideb.inf.restaurant_manager.service.AllergenService;
import hu.unideb.inf.restaurant_manager.service.dto.AllergenDto;
import hu.unideb.inf.restaurant_manager.service.mapper.AllergenMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AllergenServiceImpl implements AllergenService {

    private final AllergenRepository allergenRepository;
    private final AllergenMapper allergenMapper;

    @Override
    @Transactional(readOnly = true)
    public List<AllergenDto> findAll() {
        return allergenRepository.findAll().stream()
                .map(allergenMapper::toDto)
                .sorted(Comparator.comparing(AllergenDto::getName, String.CASE_INSENSITIVE_ORDER)
                        .thenComparing(AllergenDto::getId, Comparator.nullsLast(Comparator.naturalOrder())))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public AllergenDto findById(Long id) {
        return allergenMapper.toDto(getAllergenOrThrow(id));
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
        AllergenEntity entity = getAllergenOrThrow(id);
        entity.setName(allergenDto.getName());
        return allergenMapper.toDto(allergenRepository.save(entity));
    }

    @Override
    @Transactional
    public void deleteById(Long id) {
        AllergenEntity entity = getAllergenOrThrow(id);
        allergenRepository.delete(entity);
    }

    private AllergenEntity getAllergenOrThrow(Long id) {
        return allergenRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Allergen not found with id: " + id));
    }
}