package hu.unideb.inf.restaurant_manager;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;

import com.jayway.jsonpath.JsonPath;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@Transactional
class OrderControllerIntegrationTests {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders
                .webAppContextSetup(context)
                .apply(springSecurity())
                .build();
    }

    @Test
    void guestCanCreateViewUpdateAndDeleteOwnOrder() throws Exception {
        String createOrderJson = """
                {
                  "userId": 1,
                  "tableId": 1,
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
                .andExpect(status().isOk());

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

        MvcResult waiterOrderResult = mockMvc.perform(post("/api/order")
                        .with(httpBasic("pincer1", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(otherUserOrderJson))
                .andExpect(status().isOk())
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
}