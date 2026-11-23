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
import jdk.jshell.spi.ExecutionControl;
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
        // TODO: 1. Hitelesítsd a felhasználót a securityUtil.authenticateUser(loginDto.getUsername(), loginDto.getPassword()) segédmetódussal.
        // TODO: 2. Alakítsd át a kapott UserEntity-t UserDto-vá a userMapper.toDto(...) hívással, és add vissza.npm
        return userMapper.toDto(securityUtil.authenticateUser(loginDto.getUsername(), loginDto.getPassword()));
    }

    @Override
    @Transactional(readOnly = true)
    public UserDto getCurrentUser() {
        // TODO: Kérd le az aktuálisan bejelentkezett UserEntity-t a securityUtil.getCurrentUser() segítségével,
        //       és alakítsd át UserDto-vá a userMapper.toDto(...) hívással.
        UserEntity user = securityUtil.getCurrentUser();
        return userMapper.toDto(user);
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserDto> findAll() {
        // TODO: 1. Kérd le az összes felhasználót a userRepository.findAll() segítségével.
        // TODO: 2. Alakítsd át őket UserDto-vá a userMapper::toDto metódussal.
        // TODO: 3. Rendezd őket ID szerint növekvő sorrendbe, és térj vissza a listával.
        return userRepository.findAll().stream().map(userMapper::toDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public UserDto findById(Long id) {
        // TODO: 1. Ellenőrizd a jogosultságot a securityUtil.validateAccess(id) hívással (vendég csak a saját profilját láthatja).
        // TODO: 2. Keresd meg a felhasználót a getUserOrThrow(id) segédmetódussal, és alakítsd át a userMapper.toDto(...) hívással.
        securityUtil.validateAccess(id);
        return userMapper.toDto(getUserOrThrow(id));
    }

    @Override
    @Transactional
    public UserDto register(UserSaveDto saveDto) {
        // TODO: 1. Ellenőrizd a userRepository.existsByUsername(saveDto.getUsername()) és existsByEmail(saveDto.getEmail()) metódusokkal,
        //          hogy foglalt-e már a felhasználónév vagy az email. Ha igen, dobj IllegalArgumentException kivételt.
        // TODO: 2. Alakítsd át a saveDto-t UserEntity-vé a userMapper.toEntity(saveDto) segítségével.
        // TODO: 3. Titkosítsd a jelszót a passwordEncoder.encode(saveDto.getPassword()) metódussal, és állítsd be az entitáson.
        // TODO: 4. Állítsd be a szerepkört alapértelmezetten Role.GUEST-re (entity.setRole(Role.GUEST)).
        // TODO: 5. Mentsd el az entitást a userRepository.save(entity) hívással, és térj vissza a userMapper.toDto(...) eredménnyel.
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
        // TODO: 1. Ellenőrizd a jogosultságot a securityUtil.validateAccess(id) hívással (vendég csak a saját adatait módosíthatja).
        // TODO: 2. Keresd meg a meglévő UserEntity-t a getUserOrThrow(id) segédmetódussal.
        // TODO: 3. Ha változott a username vagy az email, ellenőrizd, hogy az új érték nem foglalt-e már (existsByUsername / existsByEmail).
        // TODO: 4. Frissítsd a username, name, email, phone mezőket, a jelszót pedig titkosítva (passwordEncoder.encode(...)).
        // TODO: 5. Mentsd el a módosított entitást a userRepository.save(entity) segítségével, és add vissza DTO-ként.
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
        // TODO: Keresd meg a felhasználót a getUserOrThrow(id) segédmetódussal, majd töröld a userRepository.delete(...) hívással.
        UserEntity entity = getUserOrThrow(id);
        userRepository.delete(entity);
    }

    private UserEntity getUserOrThrow(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found with id: " + id));
    }
}