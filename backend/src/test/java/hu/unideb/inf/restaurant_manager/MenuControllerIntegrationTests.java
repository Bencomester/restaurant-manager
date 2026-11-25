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
class MenuControllerIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void menuCrudAndBranchesShouldWork() throws Exception {
        mockMvc.perform(get("/api/menu"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].categoryId").value(1));

        mockMvc.perform(get("/api/menu/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value("Bruschetta"));

        mockMvc.perform(get("/api/menu/999"))
                .andExpect(status().isBadRequest());

        String menuWithAllergens = """
                {
                  "name": "Gulyásleves",
                  "price": 2400,
                  "description": "Marhagulyás",
                  "img": "http://img.url",
                  "active": true,
                  "categoryId": 1,
                  "allergenIds": [1, 2]
                }
                """;
        mockMvc.perform(post("/api/menu")
                        .with(httpBasic("admin", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(menuWithAllergens))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value("Gulyásleves"));

        String menuWithoutAllergens = """
                {
                  "name": "Ásványvíz",
                  "price": 500,
                  "description": "Szénsavas",
                  "active": false,
                  "categoryId": 4
                }
                """;
        mockMvc.perform(put("/api/menu/1")
                        .with(httpBasic("admin", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(menuWithoutAllergens))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.active").value(false));

        mockMvc.perform(put("/api/menu/1")
                        .with(httpBasic("admin", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                              {
                                "name": "Ásványvíz",
                                "price": 500,
                                "active": true,
                                "categoryId": 4,
                                "allergenIds": []
                              }
                              """))
                .andExpect(status().isOk());

        mockMvc.perform(delete("/api/menu/2")
                        .with(httpBasic("admin", "password")))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/menu/category")
                        .with(httpBasic("janos", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\": \"Tiltott\"}"))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/menu/category")
                        .with(httpBasic("admin", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\": \"Előételek\"}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.error.code").value("DATA_CONFLICT"));

        mockMvc.perform(get("/api/menu/5"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.allergens[0].name").value("Diófélék"))
                .andExpect(jsonPath("$.data.allergens[1].name").value("Glutén"))
                .andExpect(jsonPath("$.data.allergens[2].name").value("Laktóz"))
                .andExpect(jsonPath("$.data.allergens[3].name").value("Tojás"));
    }

    @Test
    void categoryAndAllergenCrudShouldWork() throws Exception {
        mockMvc.perform(get("/api/menu/category"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/menu/category/1"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/menu/category/999"))
                .andExpect(status().isBadRequest());

        mockMvc.perform(get("/api/menu/category/1/items"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items").isArray());

        mockMvc.perform(put("/api/menu/category/1")
                        .with(httpBasic("admin", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\": \"Friss Előételek\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value("Friss Előételek"));

        mockMvc.perform(get("/api/menu/allergen"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/menu/allergen/1"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/menu/allergen/999"))
                .andExpect(status().isBadRequest());

        MvcResult createdAllergen = mockMvc.perform(post("/api/menu/allergen")
                        .with(httpBasic("admin", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\": \"Szója\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value("Szója"))
                .andReturn();
        Integer createdAllergenId = JsonPath.read(createdAllergen.getResponse().getContentAsString(), "$.data.id");

        mockMvc.perform(delete("/api/menu/allergen/" + createdAllergenId)
                        .with(httpBasic("admin", "password")))
                .andExpect(status().isOk());

        mockMvc.perform(put("/api/menu/allergen/1")
                        .with(httpBasic("admin", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\": \"Glutén (Búza)\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value("Glutén (Búza)"));

        MvcResult createdCategory = mockMvc.perform(post("/api/menu/category")
                        .with(httpBasic("admin", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\": \"Levesek\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value("Levesek"))
                .andReturn();
        Integer createdCategoryId = JsonPath.read(createdCategory.getResponse().getContentAsString(), "$.data.id");

        mockMvc.perform(delete("/api/menu/category/" + createdCategoryId)
                        .with(httpBasic("admin", "password")))
                .andExpect(status().isOk());
    }
}