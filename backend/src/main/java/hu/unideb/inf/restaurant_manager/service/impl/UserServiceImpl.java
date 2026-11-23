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
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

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
        UserEntity user = securityUtil.getCurrentUser();
        return userMapper.toDto(user);
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserDto> findAll() {
        return userRepository.findAll().stream().map(userMapper::toDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public UserDto findById(Long id) {
        securityUtil.validateAccess(id);
        return userMapper.toDto(getUserOrThrow(id));
    }

    @Override
    @Transactional
    public UserDto register(UserSaveDto saveDto) {
        if (userRepository.existsByUsername(saveDto.getUsername()) || userRepository.existsByEmail(saveDto.getEmail())) {
            throw new IllegalArgumentException("Username or Email already exists");
        }
        UserEntity entity = userMapper.toEntity(saveDto);
        entity.setPassword(passwordEncoder.encode(saveDto.getPassword()));
        entity.setRole(Role.GUEST);
        return userMapper.toDto(userRepository.save(entity));
    }

    @Override
    @Transactional
    public UserDto update(Long id, UserSaveDto saveDto) {
        securityUtil.validateAccess(id);
        UserEntity entity = getUserOrThrow(id);
        if (!entity.getUsername().equals(saveDto.getUsername()) && userRepository.existsByUsername(saveDto.getUsername()))
        {
           throw new IllegalArgumentException("Username already exists");
        }
        if (userRepository.existsByEmail(saveDto.getEmail()) && !entity.getEmail().equals(saveDto.getEmail())) {
            throw new IllegalArgumentException("Email already exists");
        }
        entity.setUsername(saveDto.getUsername());
        entity.setEmail(saveDto.getEmail());
        entity.setPassword(passwordEncoder.encode(saveDto.getPassword()));
        entity.setPhone(saveDto.getPhone());
        entity.setName(saveDto.getName());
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