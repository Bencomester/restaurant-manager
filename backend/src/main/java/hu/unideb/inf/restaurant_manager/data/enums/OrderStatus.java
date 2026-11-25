package hu.unideb.inf.restaurant_manager.data.enums;

import java.util.Set;

public enum OrderStatus {
    PENDING,
    COOKING,
    READY,
    DELIVERED,
    COMPLETED,
    CANCELLED;

    public static Set<OrderStatus> activeStatuses() {
        return Set.of(PENDING, COOKING, READY, DELIVERED);
    }

    public static Set<OrderStatus> kitchenStatuses() {
        return Set.of(PENDING, COOKING, READY);
    }

    public boolean isTerminal() {
        return this == COMPLETED || this == CANCELLED;
    }

    public boolean canTransitionTo(OrderStatus target) {
        if (target == null || target == this) {
            return false;
        }
        return switch (this) {
            case PENDING -> target == COOKING || target == CANCELLED;
            case COOKING -> target == READY || target == CANCELLED;
            case READY -> target == DELIVERED || target == CANCELLED;
            case DELIVERED -> target == COMPLETED;
            case COMPLETED, CANCELLED -> false;
        };
    }

    public boolean canRoleTransitionTo(Role role, OrderStatus target) {
        if (role == null || !canTransitionTo(target)) {
            return false;
        }
        return switch (role) {
            case COOK -> (this == PENDING && target == COOKING)
                    || (this == COOKING && target == READY);
            case WAITER -> (this == READY && target == DELIVERED)
                    || (this == DELIVERED && target == COMPLETED)
                    || target == CANCELLED;
            case ADMIN -> true;
            case GUEST -> false;
        };
    }
}