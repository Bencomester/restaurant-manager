package hu.unideb.inf.restaurant_manager;

import hu.unideb.inf.restaurant_manager.data.enums.OrderStatus;
import hu.unideb.inf.restaurant_manager.data.enums.Role;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class OrderStatusUnitTests {

    @Test
    void isTerminalShouldMatchCompletedAndCancelledOnly() {
        assertTrue(OrderStatus.COMPLETED.isTerminal());
        assertTrue(OrderStatus.CANCELLED.isTerminal());
        assertFalse(OrderStatus.PENDING.isTerminal());
        assertFalse(OrderStatus.COOKING.isTerminal());
        assertFalse(OrderStatus.READY.isTerminal());
        assertFalse(OrderStatus.DELIVERED.isTerminal());
    }

    @Test
    void canTransitionToShouldEnforceWorkflowRules() {
        assertFalse(OrderStatus.PENDING.canTransitionTo(null));
        assertFalse(OrderStatus.PENDING.canTransitionTo(OrderStatus.PENDING));

        assertTrue(OrderStatus.PENDING.canTransitionTo(OrderStatus.COOKING));
        assertTrue(OrderStatus.PENDING.canTransitionTo(OrderStatus.CANCELLED));
        assertFalse(OrderStatus.PENDING.canTransitionTo(OrderStatus.READY));

        assertTrue(OrderStatus.COOKING.canTransitionTo(OrderStatus.READY));
        assertTrue(OrderStatus.COOKING.canTransitionTo(OrderStatus.CANCELLED));
        assertFalse(OrderStatus.COOKING.canTransitionTo(OrderStatus.DELIVERED));

        assertTrue(OrderStatus.READY.canTransitionTo(OrderStatus.DELIVERED));
        assertTrue(OrderStatus.READY.canTransitionTo(OrderStatus.CANCELLED));
        assertFalse(OrderStatus.READY.canTransitionTo(OrderStatus.COMPLETED));

        assertTrue(OrderStatus.DELIVERED.canTransitionTo(OrderStatus.COMPLETED));
        assertFalse(OrderStatus.DELIVERED.canTransitionTo(OrderStatus.CANCELLED));

        assertFalse(OrderStatus.COMPLETED.canTransitionTo(OrderStatus.CANCELLED));
        assertFalse(OrderStatus.CANCELLED.canTransitionTo(OrderStatus.PENDING));
    }

    @Test
    void canRoleTransitionToShouldEnforceRolePermissions() {
        assertFalse(OrderStatus.PENDING.canRoleTransitionTo(null, OrderStatus.COOKING));
        assertFalse(OrderStatus.PENDING.canRoleTransitionTo(Role.ADMIN, OrderStatus.READY));

        assertTrue(OrderStatus.PENDING.canRoleTransitionTo(Role.COOK, OrderStatus.COOKING));
        assertTrue(OrderStatus.COOKING.canRoleTransitionTo(Role.COOK, OrderStatus.READY));
        assertFalse(OrderStatus.PENDING.canRoleTransitionTo(Role.COOK, OrderStatus.CANCELLED));
        assertFalse(OrderStatus.READY.canRoleTransitionTo(Role.COOK, OrderStatus.DELIVERED));

        assertTrue(OrderStatus.READY.canRoleTransitionTo(Role.WAITER, OrderStatus.DELIVERED));
        assertTrue(OrderStatus.DELIVERED.canRoleTransitionTo(Role.WAITER, OrderStatus.COMPLETED));
        assertTrue(OrderStatus.PENDING.canRoleTransitionTo(Role.WAITER, OrderStatus.CANCELLED));
        assertTrue(OrderStatus.COOKING.canRoleTransitionTo(Role.WAITER, OrderStatus.CANCELLED));
        assertTrue(OrderStatus.READY.canRoleTransitionTo(Role.WAITER, OrderStatus.CANCELLED));
        assertFalse(OrderStatus.PENDING.canRoleTransitionTo(Role.WAITER, OrderStatus.COOKING));
        assertFalse(OrderStatus.COOKING.canRoleTransitionTo(Role.WAITER, OrderStatus.READY));

        assertTrue(OrderStatus.PENDING.canRoleTransitionTo(Role.ADMIN, OrderStatus.COOKING));
        assertTrue(OrderStatus.DELIVERED.canRoleTransitionTo(Role.ADMIN, OrderStatus.COMPLETED));
        assertFalse(OrderStatus.PENDING.canRoleTransitionTo(Role.GUEST, OrderStatus.COOKING));
    }
}