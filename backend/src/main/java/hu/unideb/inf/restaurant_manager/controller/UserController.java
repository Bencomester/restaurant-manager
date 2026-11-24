package hu.unideb.inf.restaurant_manager.controller;

import hu.unideb.inf.restaurant_manager.config.SecurityUtil;
import hu.unideb.inf.restaurant_manager.data.enums.Role;
import hu.unideb.inf.restaurant_manager.service.UserService;
import hu.unideb.inf.restaurant_manager.service.dto.LoginDto;
import hu.unideb.inf.restaurant_manager.service.dto.UserAdminUpdateDto;
import hu.unideb.inf.restaurant_manager.service.dto.UserDto;
import hu.unideb.inf.restaurant_manager.service.dto.UserSaveDto;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping({"api/user"})
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final SecurityUtil securityUtil;

    @PostMapping("/login")
    public UserDto login(@Valid @RequestBody LoginDto loginDto, HttpServletRequest request, HttpServletResponse response) {
        UserDto user = userService.login(loginDto);
        securityUtil.persistCurrentContext(request, response);
        return user;
    }

    @PostMapping("/logout")
    public void logout(HttpSession session) {
        securityUtil.clearAuthentication(session);
    }

    @GetMapping("/me")
    public UserDto getCurrentUser() {
        return userService.getCurrentUser();
    }

    @GetMapping("/all")
    public List<UserDto> getAllUsers() {
        return userService.findAll();
    }

    @GetMapping("/{id}")
    public UserDto getUserById(@PathVariable Long id) {
        return userService.findById(id);
    }

    @PostMapping("/register")
    public UserDto registerUser(@Valid @RequestBody UserSaveDto saveDto) {
        return userService.register(saveDto);
    }

    @PutMapping("/{id}")
    public UserDto updateUser(@PathVariable Long id, @Valid @RequestBody UserSaveDto saveDto) {
        return userService.update(id, saveDto);
    }

    @PutMapping("/{id}/admin")
    public UserDto adminUpdateUser(@PathVariable Long id, @Valid @RequestBody UserAdminUpdateDto updateDto) {
        return userService.adminUpdate(id, updateDto);
    }

    @PatchMapping("/{id}/role")
    public UserDto updateUserRole(@PathVariable Long id, @RequestParam Role role) {
        return userService.updateRole(id, role);
    }

    @DeleteMapping("/{id}")
    public void deleteUser(@PathVariable Long id) {
        userService.deleteById(id);
    }
}