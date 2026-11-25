package hu.unideb.inf.restaurant_manager.service.impl;

import hu.unideb.inf.restaurant_manager.config.SecurityUtil;
import hu.unideb.inf.restaurant_manager.data.entity.UserEntity;
import hu.unideb.inf.restaurant_manager.data.enums.OrderStatus;
import hu.unideb.inf.restaurant_manager.data.enums.Role;
import hu.unideb.inf.restaurant_manager.data.repository.OrderRepository;
import hu.unideb.inf.restaurant_manager.data.repository.UserRepository;
import hu.unideb.inf.restaurant_manager.service.UserService;
import hu.unideb.inf.restaurant_manager.service.dto.LoginDto;
import hu.unideb.inf.restaurant_manager.service.dto.UserAdminUpdateDto;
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
    private final OrderRepository orderRepository;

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
    @PreAuthorize("hasRole('ADMIN')")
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
        validateUniqueCredentials(entity, saveDto.getUsername(), saveDto.getEmail());

        entity.setUsername(saveDto.getUsername());
        entity.setEmail(saveDto.getEmail());
        entity.setPhone(saveDto.getPhone());
        entity.setName(saveDto.getName());
        entity.setPassword(passwordEncoder.encode(saveDto.getPassword()));
        return userMapper.toDto(userRepository.save(entity));
    }

    @Override
    @Transactional
    @PreAuthorize("hasRole('ADMIN')")
    public UserDto adminUpdate(Long id, UserAdminUpdateDto updateDto) {
        UserEntity entity = getUserOrThrow(id);
        validateUniqueCredentials(entity, updateDto.getUsername(), updateDto.getEmail());
        ensureNotRemovingLastAdmin(entity, updateDto.getRole());

        userMapper.updateEntityFromAdminDto(updateDto, entity);

        if (updateDto.getPassword() != null) {
            if (updateDto.getPassword().isBlank()) {
                throw new IllegalArgumentException("Password cannot be blank");
            }
            entity.setPassword(passwordEncoder.encode(updateDto.getPassword()));
        }

        return userMapper.toDto(userRepository.save(entity));
    }

    @Override
    @Transactional
    @PreAuthorize("hasRole('ADMIN')")
    public UserDto updateRole(Long id, Role role) {
        if (role == null) {
            throw new IllegalArgumentException("Role is required");
        }
        UserEntity entity = getUserOrThrow(id);
        ensureNotRemovingLastAdmin(entity, role);

        entity.setRole(role);
        return userMapper.toDto(userRepository.save(entity));
    }

    @Override
    @Transactional
    @PreAuthorize("hasRole('ADMIN')")
    public void deleteById(Long id) {
        UserEntity entity = getUserOrThrow(id);
        if (entity.getRole() == Role.ADMIN && userRepository.countByRole(Role.ADMIN) <= 1) {
            throw new IllegalArgumentException("Cannot delete the last admin user");
        }
        if (entity.getTable() != null) {
            throw new IllegalArgumentException("Cannot delete user while seated at a table");
        }
        if (orderRepository.existsByUser_idAndStatusIn(id, OrderStatus.activeStatuses())) {
            throw new IllegalArgumentException("Cannot delete user with active orders");
        }
        userRepository.delete(entity);
    }

    private void validateUniqueCredentials(UserEntity entity, String newUsername, String newEmail) {
        if (!entity.getUsername().equals(newUsername) && userRepository.existsByUsername(newUsername)) {
            throw new IllegalArgumentException("Username already exists: " + newUsername);
        }
        if (!entity.getEmail().equals(newEmail) && userRepository.existsByEmail(newEmail)) {
            throw new IllegalArgumentException("Email already exists: " + newEmail);
        }
    }

    private void ensureNotRemovingLastAdmin(UserEntity entity, Role newRole) {
        if (entity.getRole() == Role.ADMIN && newRole != Role.ADMIN && userRepository.countByRole(Role.ADMIN) <= 1) {
            throw new IllegalArgumentException("Cannot demote the last admin user");
        }
    }

    private UserEntity getUserOrThrow(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found with id: " + id));
    }
}