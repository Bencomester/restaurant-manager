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
class TableControllerIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void tableCrudAndCalculatedAvailabilityShouldWork() throws Exception {
        mockMvc.perform(get("/api/table").with(httpBasic("janos", "password")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].number").value(1))
                .andExpect(jsonPath("$.data[0].available").value(false))
                .andExpect(jsonPath("$.data[0].userId").value(1))
                .andExpect(jsonPath("$.data[1].number").value(2))
                .andExpect(jsonPath("$.data[1].available").value(true))
                .andExpect(jsonPath("$.data[1].userId").isEmpty());

        String createTableJson = """
                {
                  "number": 11,
                  "capacity": 8
                }
                """;

        mockMvc.perform(post("/api/table")
                        .with(httpBasic("janos", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createTableJson))
                .andExpect(status().isForbidden());

        MvcResult created = mockMvc.perform(post("/api/table")
                        .with(httpBasic("admin", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createTableJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.number").value(4))
                .andExpect(jsonPath("$.data.available").value(true))
                .andReturn();

        Integer createdId = JsonPath.read(created.getResponse().getContentAsString(), "$.data.id");

        mockMvc.perform(post("/api/table")
                        .with(httpBasic("admin", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createTableJson))
                .andExpect(status().isBadRequest());

        mockMvc.perform(put("/api/table/" + createdId)
                        .with(httpBasic("admin", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"number\": 11, \"capacity\": 10}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.capacity").value(11));

        mockMvc.perform(get("/api/table/999").with(httpBasic("admin", "password")))
                .andExpect(status().isBadRequest());

        mockMvc.perform(put("/api/table/" + createdId)
                        .with(httpBasic("admin", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"number\": 1, \"capacity\": 10}"))
                .andExpect(status().isBadRequest());

        mockMvc.perform(put("/api/table/" + createdId)
                        .with(httpBasic("admin", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"number\": 12, \"capacity\": 10}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.number").value(12));

        mockMvc.perform(delete("/api/table/" + createdId).with(httpBasic("admin", "password")))
                .andExpect(status().isOk());
    }

    @Test
    void selectingAndFreeingTablesShouldEnforceOwnershipAndActiveOrderRules() throws Exception {
        mockMvc.perform(post("/api/table/1/select").with(httpBasic("pincer1", "password")))
                .andExpect(status().isBadRequest());

        mockMvc.perform(post("/api/table/2/free").with(httpBasic("janos", "password")))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/table/2/select").with(httpBasic("szakacs1", "password")))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/table/2/select").with(httpBasic("janos", "password")))
                .andExpect(status().isBadRequest());

        mockMvc.perform(post("/api/table/1/free").with(httpBasic("janos", "password")))
                .andExpect(status().isBadRequest());

        mockMvc.perform(post("/api/table/1/free").with(httpBasic("pincer1", "password")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.available").value(true))
                .andExpect(jsonPath("$.data.userId").isEmpty());

        mockMvc.perform(post("/api/table/2/select").with(httpBasic("janos", "password")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.available").value(false))
                .andExpect(jsonPath("$.data.userId").value(1));

        mockMvc.perform(post("/api/table/2/free").with(httpBasic("janos", "password")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.available").value(true));

        mockMvc.perform(post("/api/table/2/free").with(httpBasic("pincer1", "password")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.available").value(true));
    }

    @Test
    void completingOrderShouldFreeTableAndDeleteGuardsShouldWork() throws Exception {
        mockMvc.perform(delete("/api/table/1").with(httpBasic("admin", "password")))
                .andExpect(status().isBadRequest());

        mockMvc.perform(patch("/api/order/1/status")
                        .param("status", "COOKING")
                        .with(httpBasic("szakacs1", "password")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("COOKING"));

        mockMvc.perform(patch("/api/order/1/status")
                        .param("status", "READY")
                        .with(httpBasic("szakacs1", "password")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("READY"));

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

        mockMvc.perform(get("/api/table/1").with(httpBasic("janos", "password")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.available").value(true))
                .andExpect(jsonPath("$.data.userId").isEmpty());

        mockMvc.perform(get("/api/user/me").with(httpBasic("janos", "password")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.tableId").isEmpty());

        mockMvc.perform(delete("/api/table/1").with(httpBasic("admin", "password")))
                .andExpect(status().isBadRequest());

        String orderJson = """
                {
                  "userId": 1,
                  "items": [ { "menuId": 1, "amount": 1 } ]
                }
                """;
        mockMvc.perform(post("/api/order")
                        .with(httpBasic("janos", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(orderJson))
                .andExpect(status().isBadRequest());

        mockMvc.perform(post("/api/table/2/select").with(httpBasic("janos", "password")))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/order")
                        .with(httpBasic("janos", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(orderJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.tableNumber").value(2));
    }
}