package hu.unideb.inf.restaurant_manager;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@Transactional
class UserControllerIntegrationTests {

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
    void loginSessionAndLogoutShouldWork() throws Exception {
        mockMvc.perform(post("/api/user/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\": \"janos\", \"password\": \"wrongpass\"}"))
                .andExpect(status().isUnauthorized());

        MvcResult loginResult = mockMvc.perform(post("/api/user/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\": \"janos\", \"password\": \"password\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.username").value("janos"))
                .andReturn();

        MockHttpSession session = (MockHttpSession) loginResult.getRequest().getSession(false);

        mockMvc.perform(get("/api/user/me").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.username").value("janos"));

        mockMvc.perform(post("/api/user/logout").session(session))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/user/me").session(session))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void registrationValidationAndDuplicateChecksShouldWork() throws Exception {
        String registerJson = """
                {
                  "username": "teszt_elek",
                  "name": "Teszt Elek",
                  "email": "teszt@example.com",
                  "phone": "+36301119999",
                  "password": "password123"
                }
                """;

        mockMvc.perform(post("/api/user/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.username").value("teszt_elek"))
                .andExpect(jsonPath("$.data.role").value("GUEST"));

        mockMvc.perform(post("/api/user/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerJson))
                .andExpect(status().isBadRequest());

        mockMvc.perform(post("/api/user/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "username": "masik_user",
                                  "name": "Teszt Elek",
                                  "email": "teszt@example.com",
                                  "password": "password123"
                                }
                                """))
                .andExpect(status().isBadRequest());

        mockMvc.perform(post("/api/user/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\": \"u\", \"name\": \"N\", \"email\": \"a@b.c\", \"password\": \"123\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error.code").value("VALIDATION_ERROR"));
    }

    @Test
    void guestCanViewAndUpdateOwnProfile() throws Exception {
        mockMvc.perform(get("/api/user/1").with(httpBasic("janos", "password")))
                .andExpect(status().isOk());

        mockMvc.perform(put("/api/user/1")
                        .with(httpBasic("janos", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "username": "janos",
                                  "name": "Kovács János Frissítve",
                                  "email": "janos@example.com",
                                  "phone": "+36309990000",
                                  "password": "password123"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value("Kovács János Frissítve"));

        // Verify login works with the newly updated password
        mockMvc.perform(get("/api/user/1").with(httpBasic("janos", "password123")))
                .andExpect(status().isOk());
    }

    @Test
    void guestCannotAccessOrModifyOtherUsersAndAdminHasFullAccess() throws Exception {
        mockMvc.perform(get("/api/user/2").with(httpBasic("janos", "password")))
                .andExpect(status().isForbidden());

        mockMvc.perform(put("/api/user/2")
                        .with(httpBasic("janos", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "username": "pincer1",
                                  "name": "Hacker",
                                  "email": "pincer1@restaurant.hu",
                                  "password": "password123"
                                }
                                """))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/user/all").with(httpBasic("janos", "password")))
                .andExpect(status().isForbidden());

        mockMvc.perform(delete("/api/user/2").with(httpBasic("janos", "password")))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/user/all").with(httpBasic("admin", "password")))
                .andExpect(status().isOk());

        mockMvc.perform(delete("/api/user/3").with(httpBasic("admin", "password")))
                .andExpect(status().isOk());
    }
}