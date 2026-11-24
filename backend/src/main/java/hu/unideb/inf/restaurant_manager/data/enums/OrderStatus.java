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
}