package hu.unideb.inf.restaurant_manager.config;

import hu.unideb.inf.restaurant_manager.data.entity.UserEntity;
import hu.unideb.inf.restaurant_manager.data.repository.OrderRepository;
import hu.unideb.inf.restaurant_manager.data.repository.TableRepository;
import hu.unideb.inf.restaurant_manager.data.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class SecurityUtil {

    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final TableRepository tableRepository;
    private final AuthenticationManager authenticationManager;
    private final SecurityContextRepository securityContextRepository = new HttpSessionSecurityContextRepository();

    public UserEntity authenticateUser(String username, String password) {
        Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(username, password)
        );
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(auth);
        SecurityContextHolder.setContext(context);
        return (UserEntity) auth.getPrincipal();
    }

    public UserEntity getCurrentUser() {
        Long userId = getAuthenticatedUserId();
        if (userId == null) {
            throw new BadCredentialsException("No authenticated user found");
        }
        return userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with id: " + userId));
    }

    public boolean isSelf(Long userId) {
        Long currentUserId = getAuthenticatedUserId();
        return currentUserId != null && currentUserId.equals(userId);
    }

    public boolean isOrderOwner(Long orderId) {
        Long currentUserId = getAuthenticatedUserId();
        if (currentUserId == null || orderId == null) {
            return false;
        }
        return orderRepository.findById(orderId)
                .map(order -> order.getUser().getId().equals(currentUserId))
                .orElse(false);
    }

    public boolean isTableOwner(Long tableId) {
        Long currentUserId = getAuthenticatedUserId();
        if (currentUserId == null || tableId == null) {
            return false;
        }
        return tableRepository.findById(tableId)
                .map(table -> table.getUser() != null && table.getUser().getId().equals(currentUserId))
                .orElse(false);
    }

    public void persistCurrentContext(HttpServletRequest request, HttpServletResponse response) {
        if (request.getSession(false) != null) {
            request.changeSessionId();
        }
        securityContextRepository.saveContext(SecurityContextHolder.getContext(), request, response);
    }

    public void clearAuthentication(HttpSession session) {
        SecurityContextHolder.clearContext();
        if (session != null) {
            session.invalidate();
        }
    }

    private Long getAuthenticatedUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || !(auth.getPrincipal() instanceof UserEntity user)) {
            return null;
        }
        return user.getId();
    }
}