package hu.unideb.inf.restaurant_manager;

import hu.unideb.inf.restaurant_manager.config.SecurityUtil;
import hu.unideb.inf.restaurant_manager.data.entity.OrderEntity;
import hu.unideb.inf.restaurant_manager.data.entity.TableEntity;
import hu.unideb.inf.restaurant_manager.data.entity.UserEntity;
import hu.unideb.inf.restaurant_manager.data.repository.OrderRepository;
import hu.unideb.inf.restaurant_manager.data.repository.TableRepository;
import hu.unideb.inf.restaurant_manager.data.repository.UserRepository;
import jakarta.servlet.http.HttpSession;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class SecurityUtilUnitTests {

    @Mock
    private UserRepository userRepository;
    @Mock
    private OrderRepository orderRepository;
    @Mock
    private TableRepository tableRepository;
    @Mock
    private AuthenticationManager authenticationManager;

    @InjectMocks
    private SecurityUtil securityUtil;

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    private UserEntity authenticateAs(Long id) {
        UserEntity user = new UserEntity();
        user.setId(id);
        var auth = new UsernamePasswordAuthenticationToken(user, null, List.of());
        SecurityContextHolder.getContext().setAuthentication(auth);
        return user;
    }

    @Test
    void unauthenticatedOrInvalidPrincipalShouldReturnFalseOrThrow() {
        assertThrows(BadCredentialsException.class, () -> securityUtil.getCurrentUser());
        assertFalse(securityUtil.isSelf(1L));
        assertFalse(securityUtil.isOrderOwner(1L));
        assertFalse(securityUtil.isTableOwner(1L));

        var unauthenticated = new UsernamePasswordAuthenticationToken("user", "pass");
        SecurityContextHolder.getContext().setAuthentication(unauthenticated);
        assertFalse(securityUtil.isSelf(1L));

        var stringPrincipal = new UsernamePasswordAuthenticationToken("anonymous", null, List.of());
        SecurityContextHolder.getContext().setAuthentication(stringPrincipal);
        assertFalse(securityUtil.isSelf(1L));
    }

    @Test
    void getCurrentUserShouldThrowWhenDeletedFromRepository() {
        authenticateAs(99L);
        when(userRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(IllegalArgumentException.class, () -> securityUtil.getCurrentUser());
    }

    @Test
    void ownershipGuardsShouldHandleNullMissingAndMismatchCases() {
        UserEntity currentUser = authenticateAs(1L);
        UserEntity otherUser = new UserEntity();
        otherUser.setId(2L);

        assertTrue(securityUtil.isSelf(1L));
        assertFalse(securityUtil.isSelf(2L));

        assertFalse(securityUtil.isOrderOwner(null));
        when(orderRepository.findById(999L)).thenReturn(Optional.empty());
        assertFalse(securityUtil.isOrderOwner(999L));

        OrderEntity ownOrder = new OrderEntity();
        ownOrder.setUser(currentUser);
        when(orderRepository.findById(10L)).thenReturn(Optional.of(ownOrder));
        assertTrue(securityUtil.isOrderOwner(10L));

        OrderEntity otherOrder = new OrderEntity();
        otherOrder.setUser(otherUser);
        when(orderRepository.findById(11L)).thenReturn(Optional.of(otherOrder));
        assertFalse(securityUtil.isOrderOwner(11L));

        assertFalse(securityUtil.isTableOwner(null));
        when(tableRepository.findById(999L)).thenReturn(Optional.empty());
        assertFalse(securityUtil.isTableOwner(999L));

        TableEntity emptyTable = new TableEntity();
        when(tableRepository.findById(20L)).thenReturn(Optional.of(emptyTable));
        assertFalse(securityUtil.isTableOwner(20L));

        TableEntity otherTable = new TableEntity();
        otherTable.setUser(otherUser);
        when(tableRepository.findById(21L)).thenReturn(Optional.of(otherTable));
        assertFalse(securityUtil.isTableOwner(21L));

        TableEntity ownTable = new TableEntity();
        ownTable.setUser(currentUser);
        when(tableRepository.findById(22L)).thenReturn(Optional.of(ownTable));
        assertTrue(securityUtil.isTableOwner(22L));
    }

    @Test
    void clearAuthenticationShouldHandleNullAndActiveSessions() {
        authenticateAs(1L);
        securityUtil.clearAuthentication(null);
        assertNull(SecurityContextHolder.getContext().getAuthentication());

        HttpSession session = mock(HttpSession.class);
        authenticateAs(1L);
        securityUtil.clearAuthentication(session);
        verify(session).invalidate();
        assertNull(SecurityContextHolder.getContext().getAuthentication());
    }
}