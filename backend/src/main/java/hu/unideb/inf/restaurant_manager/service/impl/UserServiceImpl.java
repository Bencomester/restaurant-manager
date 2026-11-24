package hu.unideb.inf.restaurant_manager.service.impl;

import hu.unideb.inf.restaurant_manager.config.SecurityUtil;
import hu.unideb.inf.restaurant_manager.data.entity.UserEntity;
import hu.unideb.inf.restaurant_manager.data.enums.Role;
import hu.unideb.inf.restaurant_manager.data.repository.UserRepository;
import hu.unideb.inf.restaurant_manager.service.UserService;
import hu.unideb.inf.restaurant_manager.service.dto.LoginDto;
import hu.unideb.inf.restaurant_manager.service.dto.UserDto;
import hu.unideb.inf.restaurant_manager.service.dto.UserSaveDto;
import hu.unideb.inf.restaurant_manager.service.mapper.UserMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final SecurityUtil securityUtil;

    @Override
    @Transactional(readOnly = true)
    public UserDto login(LoginDto loginDto) {
        return userMapper.toDto(securityUtil.authenticateUser(loginDto.getUsername(), loginDto.getPassword()));
    }

    @Override
    @Transactional(readOnly = true)
    public UserDto getCurrentUser() {
        return userMapper.toDto(securityUtil.getCurrentUser());
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserDto> findAll() {
        return userRepository.findAll().stream()
                .map(userMapper::toDto)
                .sorted(Comparator.comparingLong(UserDto::getId))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    @PreAuthorize("hasRole('ADMIN') or @securityUtil.isSelf(#id)")
    public UserDto findById(Long id) {
        return userMapper.toDto(getUserOrThrow(id));
    }

    @Override
    @Transactional
    public UserDto register(UserSaveDto saveDto) {
        if (userRepository.existsByUsername(saveDto.getUsername())) {
            throw new IllegalArgumentException("Username already exists: " + saveDto.getUsername());
        }
        if (userRepository.existsByEmail(saveDto.getEmail())) {
            throw new IllegalArgumentException("Email already exists: " + saveDto.getEmail());
        }
        UserEntity entity = userMapper.toEntity(saveDto);
        entity.setPassword(passwordEncoder.encode(saveDto.getPassword()));
        entity.setRole(Role.GUEST);
        return userMapper.toDto(userRepository.save(entity));
    }

    @Override
    @Transactional
    @PreAuthorize("hasRole('ADMIN') or @securityUtil.isSelf(#id)")
    public UserDto update(Long id, UserSaveDto saveDto) {
        UserEntity entity = getUserOrThrow(id);
        if (!entity.getUsername().equals(saveDto.getUsername()) && userRepository.existsByUsername(saveDto.getUsername())) {
            throw new IllegalArgumentException("Username already exists");
        }
        if (!entity.getEmail().equals(saveDto.getEmail()) && userRepository.existsByEmail(saveDto.getEmail())) {
            throw new IllegalArgumentException("Email already exists");
        }
        entity.setUsername(saveDto.getUsername());
        entity.setEmail(saveDto.getEmail());
        entity.setPhone(saveDto.getPhone());
        entity.setName(saveDto.getName());
        entity.setPassword(passwordEncoder.encode(saveDto.getPassword()));
        return userMapper.toDto(userRepository.save(entity));
    }

    @Override
    @Transactional
    public void deleteById(Long id) {
        UserEntity entity = getUserOrThrow(id);
        userRepository.delete(entity);
    }

    private UserEntity getUserOrThrow(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found with id: " + id));
    }
}