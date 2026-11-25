package hu.unideb.inf.restaurant_manager;

import hu.unideb.inf.restaurant_manager.config.ExceptionHandlerConfig;
import hu.unideb.inf.restaurant_manager.config.SecurityConfig;
import hu.unideb.inf.restaurant_manager.controller.OrderController;
import hu.unideb.inf.restaurant_manager.data.repository.UserRepository;
import hu.unideb.inf.restaurant_manager.service.OrderService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(OrderController.class)
@Import({SecurityConfig.class, ExceptionHandlerConfig.class})
class OrderControllerWebMvcTests {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private OrderService orderService;

    @MockitoBean
    private UserRepository userRepository;

    @Test
    @WithMockUser(roles = "GUEST")
    void filterChainShouldBlockGuestFromAllOrders() throws Exception {
        mockMvc.perform(get("/api/order/all"))
                .andExpect(status().isForbidden());

        verify(orderService, never()).findAll();
    }

    @Test
    @WithMockUser(roles = "COOK")
    void filterChainShouldBlockCookFromDeletingOrders() throws Exception {
        mockMvc.perform(delete("/api/order/1"))
                .andExpect(status().isForbidden());

        verify(orderService, never()).deleteById(1L);
    }

    @Test
    @WithMockUser(roles = "COOK")
    void invalidEnumStatusShouldReturn400InsteadOf500() throws Exception {
        mockMvc.perform(patch("/api/order/1/status").param("status", "INVALID_STATUS"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error.code").value("INVALID_REQUEST"));
    }

    @Test
    @WithMockUser(roles = "WAITER")
    void emptyOrderItemsShouldFailValidationWith400() throws Exception {
        mockMvc.perform(post("/api/order")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"userId\": 1, \"items\": []}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error.code").value("VALIDATION_ERROR"));

        verify(orderService, never()).createOrder(any());
    }

    @Test
    @WithMockUser(roles = "GUEST")
    void filterChainShouldBlockGuestFromKitchenAndTableOrders() throws Exception {
        mockMvc.perform(get("/api/order/kitchen"))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/order/table/1"))
                .andExpect(status().isForbidden());

        verify(orderService, never()).findKitchenOrders();
        verify(orderService, never()).findByTableId(1L);
    }

    @Test
    @WithMockUser(roles = "WAITER")
    void filterChainShouldBlockWaiterFromKitchenOrders() throws Exception {
        mockMvc.perform(get("/api/order/kitchen"))
                .andExpect(status().isForbidden());

        verify(orderService, never()).findKitchenOrders();
    }

    @Test
    @WithMockUser(roles = "WAITER")
    void malformedJsonShouldReturn400InvalidRequest() throws Exception {
        mockMvc.perform(post("/api/order")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{invalid-json"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error.code").value("INVALID_REQUEST"));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void unexpectedExceptionShouldReturn500InternalServerError() throws Exception {
        when(orderService.findAll()).thenThrow(new RuntimeException("Unexpected failure"));

        mockMvc.perform(get("/api/order/all"))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.error.code").value("INTERNAL_SERVER_ERROR"));
    }
}