package hu.unideb.inf.restaurant_manager;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class UserControllerIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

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

        assertNotNull(session);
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

    @Test
    void staffShouldOnlyAccessAndUpdateOwnProfile() throws Exception {
        mockMvc.perform(get("/api/user/2").with(httpBasic("pincer1", "password")))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/user/4").with(httpBasic("pincer1", "password")))
                .andExpect(status().isForbidden());

        mockMvc.perform(put("/api/user/4")
                        .with(httpBasic("szakacs1", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "username": "admin",
                                  "name": "Hacked",
                                  "email": "admin@restaurant.hu",
                                  "password": "password123"
                                }
                                """))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminCanUpdateUserDataAndRoleWithOptionalPassword() throws Exception {
        mockMvc.perform(put("/api/user/1/admin")
                        .with(httpBasic("admin", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "username": "janos_uj",
                                  "name": "Kovács János Pincér",
                                  "email": "janos.uj@example.com",
                                  "phone": "+36301112233",
                                  "role": "WAITER"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.username").value("janos_uj"))
                .andExpect(jsonPath("$.data.name").value("Kovács János Pincér"))
                .andExpect(jsonPath("$.data.role").value("WAITER"));

        mockMvc.perform(get("/api/user/me").with(httpBasic("janos_uj", "password")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.role").value("WAITER"));

        mockMvc.perform(put("/api/user/1/admin")
                        .with(httpBasic("admin", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "username": "janos_uj",
                                  "name": "Kovács János Pincér",
                                  "email": "janos.uj@example.com",
                                  "password": "newpassword123",
                                  "role": "COOK"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.role").value("COOK"));

        mockMvc.perform(get("/api/user/me").with(httpBasic("janos_uj", "newpassword123")))
                .andExpect(status().isOk());

        mockMvc.perform(patch("/api/user/1/role")
                        .param("role", "GUEST")
                        .with(httpBasic("admin", "password")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.role").value("GUEST"));
    }

    @Test
    void nonAdminCannotUseAdminUserUpdateEndpointsAndLastAdminIsProtected() throws Exception {
        String updateJson = """
                {
                  "username": "janos",
                  "name": "Kovács János",
                  "email": "janos@example.com",
                  "role": "ADMIN"
                }
                """;

        mockMvc.perform(put("/api/user/1/admin")
                        .with(httpBasic("janos", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(updateJson))
                .andExpect(status().isForbidden());

        mockMvc.perform(patch("/api/user/1/role")
                        .param("role", "ADMIN")
                        .with(httpBasic("pincer1", "password")))
                .andExpect(status().isForbidden());

        mockMvc.perform(patch("/api/user/4/role")
                        .param("role", "GUEST")
                        .with(httpBasic("admin", "password")))
                .andExpect(status().isBadRequest());

        mockMvc.perform(put("/api/user/1/admin")
                        .with(httpBasic("admin", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "username": "pincer1",
                                  "name": "Kovács János",
                                  "email": "janos@example.com",
                                  "role": "GUEST"
                                }
                                """))
                .andExpect(status().isBadRequest());

        mockMvc.perform(put("/api/user/4/admin")
                        .with(httpBasic("admin", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                              {
                                "username": "admin",
                                "name": "Adminisztrátor",
                                "email": "admin@restaurant.hu",
                                "role": "GUEST"
                              }
                              """))
                .andExpect(status().isBadRequest());

        mockMvc.perform(delete("/api/user/4").with(httpBasic("admin", "password")))
                .andExpect(status().isBadRequest());

        mockMvc.perform(put("/api/user/1/admin")
                        .with(httpBasic("admin", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                              {
                                "username": "janos",
                                "name": "Kovács János",
                                "email": "janos@example.com",
                                "password": "        ",
                                "role": "GUEST"
                              }
                              """))
                .andExpect(status().isBadRequest());

        mockMvc.perform(patch("/api/user/1/role")
                        .with(httpBasic("admin", "password")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error.code").value("INVALID_REQUEST"));

        mockMvc.perform(patch("/api/user/1/role")
                        .param("role", "SUPERADMIN")
                        .with(httpBasic("admin", "password")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error.code").value("INVALID_REQUEST"));
    }

    @Test
    void adminDuplicateEmailAndMultiAdminLifecycleShouldWork() throws Exception {
        mockMvc.perform(get("/api/user/999").with(httpBasic("admin", "password")))
                .andExpect(status().isBadRequest());

        mockMvc.perform(put("/api/user/1/admin")
                        .with(httpBasic("admin", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "username": "janos",
                                  "name": "Kovács János",
                                  "email": "pincer1@restaurant.hu",
                                  "role": "GUEST"
                                }
                                """))
                .andExpect(status().isBadRequest());

        mockMvc.perform(put("/api/user/4/admin")
                        .with(httpBasic("admin", "password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "username": "admin",
                                  "name": "Fő Adminisztrátor",
                                  "email": "admin@restaurant.hu",
                                  "role": "ADMIN"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value("Fő Adminisztrátor"));

        mockMvc.perform(patch("/api/user/2/role")
                        .param("role", "ADMIN")
                        .with(httpBasic("admin", "password")))
                .andExpect(status().isOk());

        mockMvc.perform(patch("/api/user/2/role")
                        .param("role", "WAITER")
                        .with(httpBasic("admin", "password")))
                .andExpect(status().isOk());

        mockMvc.perform(patch("/api/user/2/role")
                        .param("role", "ADMIN")
                        .with(httpBasic("admin", "password")))
                .andExpect(status().isOk());

        mockMvc.perform(delete("/api/user/2").with(httpBasic("admin", "password")))
                .andExpect(status().isOk());
    }
}