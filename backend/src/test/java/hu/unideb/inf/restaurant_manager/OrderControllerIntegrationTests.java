package hu.unideb.inf.restaurant_manager;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class OrderControllerIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void guestCanCreateViewUpdateAndDeleteOwnOrder() throws Exception {
        String createOrderJson = """
                {
                  "userId": 1,
                  "note": "Kérjük csípős szósz nélkül",
                  "items": [
                    { "menuId": 1, "amount": 2 },
                    { "menuId": 3, "amount": 1 }
                  ]
                }
                """;

        MvcResult createResult = mockMvc.perform(post("/api/order")
                        .with(httpBasic("janos", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createOrderJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.tableNumber").value(1))
                .andExpect(jsonPath("$.data.totalPrice").value(7100))
                .andReturn();

        Integer janosOrderId = JsonPath.read(createResult.getResponse().getContentAsString(), "$.data.id");

        mockMvc.perform(get("/api/order/" + janosOrderId).with(httpBasic("janos", "password")))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/order/user/1").with(httpBasic("janos", "password")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").isArray());

        String updateOwnOrderJson = """
                {
                  "userId": 1,
                  "note": "Módosított megjegyzés",
                  "items": [ { "menuId": 1, "amount": 1 } ]
                }
                """;
        mockMvc.perform(put("/api/order/" + janosOrderId)
                        .with(httpBasic("janos", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(updateOwnOrderJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.tableNumber").value(1))
                .andExpect(jsonPath("$.data.totalPrice").value(1800))
                .andExpect(jsonPath("$.data.note").value("Módosított megjegyzés"));

        mockMvc.perform(delete("/api/order/" + janosOrderId)
                        .with(httpBasic("janos", "password")))
                .andExpect(status().isOk());
    }

    @Test
    void guestCannotCreateViewUpdateOrDeleteOtherUsersOrders() throws Exception {
        String otherUserOrderJson = """
                {
                  "userId": 2,
                  "items": [ { "menuId": 1, "amount": 1 } ]
                }
                """;

        mockMvc.perform(post("/api/table/2/select").with(httpBasic("pincer1", "password")))
                .andExpect(status().isOk());

        MvcResult waiterOrderResult = mockMvc.perform(post("/api/order")
                        .with(httpBasic("pincer1", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(otherUserOrderJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.tableNumber").value(2))
                .andReturn();

        Integer otherOrderId = JsonPath.read(waiterOrderResult.getResponse().getContentAsString(), "$.data.id");

        mockMvc.perform(post("/api/order")
                        .with(httpBasic("janos", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(otherUserOrderJson))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/order/" + otherOrderId).with(httpBasic("janos", "password")))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/order/user/2").with(httpBasic("janos", "password")))
                .andExpect(status().isForbidden());

        mockMvc.perform(put("/api/order/" + otherOrderId)
                        .with(httpBasic("janos", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(otherUserOrderJson))
                .andExpect(status().isForbidden());

        mockMvc.perform(delete("/api/order/" + otherOrderId)
                        .with(httpBasic("janos", "password")))
                .andExpect(status().isForbidden());
    }

    @Test
    void staffOperationsAndInactiveMenuValidationShouldWork() throws Exception {
        mockMvc.perform(get("/api/order/all").with(httpBasic("szakacs1", "password")))
                .andExpect(status().isOk());

        mockMvc.perform(patch("/api/order/1/status")
                        .param("status", "COOKING")
                        .with(httpBasic("szakacs1", "password")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("COOKING"));

        mockMvc.perform(delete("/api/order/1").with(httpBasic("szakacs1", "password")))
                .andExpect(status().isForbidden());

        mockMvc.perform(delete("/api/order/1").with(httpBasic("pincer1", "password")))
                .andExpect(status().isOk());

        mockMvc.perform(put("/api/menu/1")
                        .with(httpBasic("admin", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Bruschetta",
                                  "price": 1800,
                                  "active": false,
                                  "categoryId": 1
                                }
                                """))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/order")
                        .with(httpBasic("janos", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "userId": 1,
                                  "items": [ { "menuId": 1, "amount": 1 } ]
                                }
                                """))
                .andExpect(status().isBadRequest());
    }

    @Test
    void roleBasedOrderStatusTransitionsAndGuestLockShouldWork() throws Exception {
        mockMvc.perform(patch("/api/order/1/status")
                        .param("status", "COOKING")
                        .with(httpBasic("janos", "password")))
                .andExpect(status().isForbidden());

        mockMvc.perform(patch("/api/order/1/status")
                        .param("status", "COOKING")
                        .with(httpBasic("pincer1", "password")))
                .andExpect(status().isForbidden());

        mockMvc.perform(patch("/api/order/1/status")
                        .param("status", "READY")
                        .with(httpBasic("szakacs1", "password")))
                .andExpect(status().isBadRequest());

        mockMvc.perform(patch("/api/order/1/status")
                        .param("status", "COMPLETED")
                        .with(httpBasic("pincer1", "password")))
                .andExpect(status().isBadRequest());

        mockMvc.perform(patch("/api/order/1/status")
                        .param("status", "COOKING")
                        .with(httpBasic("szakacs1", "password")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("COOKING"));

        mockMvc.perform(put("/api/order/1")
                        .with(httpBasic("janos", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "userId": 1,
                                  "note": "Túl késő módosítani",
                                  "items": [ { "menuId": 1, "amount": 1 } ]
                                }
                                """))
                .andExpect(status().isBadRequest());

        mockMvc.perform(delete("/api/order/1").with(httpBasic("janos", "password")))
                .andExpect(status().isBadRequest());

        mockMvc.perform(patch("/api/order/1/status")
                        .param("status", "CANCELLED")
                        .with(httpBasic("szakacs1", "password")))
                .andExpect(status().isForbidden());

        mockMvc.perform(patch("/api/order/1/status")
                        .param("status", "READY")
                        .with(httpBasic("szakacs1", "password")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("READY"));

        mockMvc.perform(patch("/api/order/1/status")
                        .param("status", "DELIVERED")
                        .with(httpBasic("szakacs1", "password")))
                .andExpect(status().isForbidden());

        mockMvc.perform(patch("/api/order/1/status")
                        .param("status", "DELIVERED")
                        .with(httpBasic("pincer1", "password")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("DELIVERED"));

        mockMvc.perform(patch("/api/order/1/status")
                        .param("status", "COMPLETED")
                        .with(httpBasic("pincer1", "password")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("COMPLETED"));

        mockMvc.perform(patch("/api/order/1/status")
                        .param("status", "CANCELLED")
                        .with(httpBasic("admin", "password")))
                .andExpect(status().isBadRequest());

        mockMvc.perform(delete("/api/order/1").with(httpBasic("admin", "password")))
                .andExpect(status().isBadRequest());
    }

    @Test
    void kitchenOrdersShouldReturnPendingCookingAndReadyInCreationOrder() throws Exception {
        MvcResult secondOrderResult = mockMvc.perform(post("/api/order")
                        .with(httpBasic("janos", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "userId": 1,
                                  "items": [ { "menuId": 1, "amount": 1 } ]
                                }
                                """))
                .andExpect(status().isOk())
                .andReturn();
        Integer secondOrderId = JsonPath.read(secondOrderResult.getResponse().getContentAsString(), "$.data.id");

        MvcResult cancelledOrderResult = mockMvc.perform(post("/api/order")
                        .with(httpBasic("janos", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "userId": 1,
                                  "items": [ { "menuId": 3, "amount": 1 } ]
                                }
                                """))
                .andExpect(status().isOk())
                .andReturn();
        Integer cancelledOrderId = JsonPath.read(cancelledOrderResult.getResponse().getContentAsString(), "$.data.id");

        mockMvc.perform(patch("/api/order/" + cancelledOrderId + "/status")
                        .param("status", "CANCELLED")
                        .with(httpBasic("pincer1", "password")))
                .andExpect(status().isOk());

        mockMvc.perform(patch("/api/order/1/status")
                        .param("status", "COOKING")
                        .with(httpBasic("szakacs1", "password")))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/order/kitchen").with(httpBasic("szakacs1", "password")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(2))
                .andExpect(jsonPath("$.data[0].id").value(1))
                .andExpect(jsonPath("$.data[0].status").value("COOKING"))
                .andExpect(jsonPath("$.data[1].id").value(secondOrderId))
                .andExpect(jsonPath("$.data[1].status").value("PENDING"));

        mockMvc.perform(get("/api/order/kitchen").with(httpBasic("admin", "password")))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/order/kitchen").with(httpBasic("janos", "password")))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/order/kitchen").with(httpBasic("pincer1", "password")))
                .andExpect(status().isForbidden());
    }

    @Test
    void staffCanViewOrdersByTableAndGuestIsBlocked() throws Exception {
        mockMvc.perform(get("/api/order/table/1").with(httpBasic("janos", "password")))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/order/table/1").with(httpBasic("pincer1", "password")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(1))
                .andExpect(jsonPath("$.data[0].id").value(1))
                .andExpect(jsonPath("$.data[0].tableNumber").value(1));

        mockMvc.perform(get("/api/order/table/2").with(httpBasic("szakacs1", "password")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(0));

        mockMvc.perform(get("/api/order/table/999").with(httpBasic("admin", "password")))
                .andExpect(status().isBadRequest());
    }

    @Test
    void completingOrderWithOtherActiveOrdersAndErrorPathsShouldWork() throws Exception {
        mockMvc.perform(get("/api/order/999").with(httpBasic("admin", "password")))
                .andExpect(status().isBadRequest());

        mockMvc.perform(get("/api/order/user/999").with(httpBasic("admin", "password")))
                .andExpect(status().isBadRequest());

        mockMvc.perform(post("/api/order")
                        .with(httpBasic("janos", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "userId": 1,
                                  "items": [ { "menuId": 999, "amount": 1 } ]
                                }
                                """))
                .andExpect(status().isBadRequest());

        MvcResult secondOrder = mockMvc.perform(post("/api/order")
                        .with(httpBasic("janos", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "userId": 1,
                                  "items": [ { "menuId": 1, "amount": 1 } ]
                                }
                                """))
                .andExpect(status().isOk())
                .andReturn();
        Integer secondOrderId = JsonPath.read(secondOrder.getResponse().getContentAsString(), "$.data.id");

        for (String status : new String[]{"COOKING", "READY", "DELIVERED", "COMPLETED"}) {
            mockMvc.perform(patch("/api/order/1/status")
                            .param("status", status)
                            .with(httpBasic("admin", "password")))
                    .andExpect(status().isOk());
        }

        mockMvc.perform(get("/api/table/1").with(httpBasic("admin", "password")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.available").value(false))
                .andExpect(jsonPath("$.data.userId").value(1));

        mockMvc.perform(post("/api/table/1/free").with(httpBasic("pincer1", "password")))
                .andExpect(status().isOk());

        for (String status : new String[]{"COOKING", "READY", "DELIVERED", "COMPLETED"}) {
            mockMvc.perform(patch("/api/order/" + secondOrderId + "/status")
                            .param("status", status)
                            .with(httpBasic("admin", "password")))
                    .andExpect(status().isOk());
        }

        mockMvc.perform(post("/api/table/1/select").with(httpBasic("janos", "password")))
                .andExpect(status().isOk());

        MvcResult thirdOrder = mockMvc.perform(post("/api/order")
                        .with(httpBasic("janos", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "userId": 1,
                                  "items": [ { "menuId": 1, "amount": 1 } ]
                                }
                                """))
                .andExpect(status().isOk())
                .andReturn();
        Integer thirdOrderId = JsonPath.read(thirdOrder.getResponse().getContentAsString(), "$.data.id");

        mockMvc.perform(patch("/api/order/" + thirdOrderId + "/status")
                        .param("status", "CANCELLED")
                        .with(httpBasic("pincer1", "password")))
                .andExpect(status().isOk());

        mockMvc.perform(put("/api/order/" + thirdOrderId)
                        .with(httpBasic("admin", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "userId": 1,
                                  "items": [ { "menuId": 1, "amount": 2 } ]
                                }
                                """))
                .andExpect(status().isBadRequest());
    }
}