package com.bankease.bankease_backend;

import com.bankease.bankease_backend.config.SecurityConfig;
import com.bankease.bankease_backend.controller.BankingController;
import com.bankease.bankease_backend.controller.TestController;
import com.bankease.bankease_backend.dto.UserResponse;
import com.bankease.bankease_backend.entity.User;
import com.bankease.bankease_backend.security.JwtAuthFilter;
import com.bankease.bankease_backend.service.BankingService;
import com.bankease.bankease_backend.service.JwtService;
import com.bankease.bankease_backend.service.UserService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(controllers = {TestController.class, BankingController.class})
@Import({SecurityConfig.class, JwtAuthFilter.class, JwtService.class})
class SecurityAndControllerTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtService jwtService;

    @MockitoBean
    private UserService userService;

    @MockitoBean
    private BankingService bankingService;

    @Test
    void testEndpointIsPublic() throws Exception {
        mockMvc.perform(get("/api/test"))
                .andExpect(status().isOk())
                .andExpect(content().string("BankEase Backend is Running"));
    }

    @Test
    void profileRequiresAuthenticationAndHandlesInvalidTokenGracefully() throws Exception {
        mockMvc.perform(get("/api/profile"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Unauthorized. Please log in."));

        mockMvc.perform(get("/api/profile")
                        .header("Authorization", "Bearer not-a-valid-jwt-token"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Unauthorized. Please log in."));
    }

    @Test
    void profileSucceedsWithValidJwtToken() throws Exception {
        User user = new User();
        user.setId(1L);
        user.setEmail("aditya@example.com");
        String token = jwtService.generateToken(user);

        when(userService.getProfile("aditya@example.com"))
                .thenReturn(new UserResponse(1L, "Aditya Prasad", "aditya@example.com", "9876543210", false, null));

        mockMvc.perform(get("/api/profile")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("aditya@example.com"))
                .andExpect(jsonPath("$.name").value("Aditya Prasad"));
    }

    @Test
    void registerValidatesRequestBody() throws Exception {
        mockMvc.perform(post("/api/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"\",\"email\":\"bad\",\"password\":\"123\",\"phoneNumber\":\"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").isNotEmpty());
    }

    @Test
    void transferValidatesIfscAndRequiresAuth() throws Exception {
        User user = new User();
        user.setId(1L);
        user.setEmail("aditya@example.com");
        String token = jwtService.generateToken(user);

        mockMvc.perform(post("/api/transactions/transfer")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fromAccountId\":1,\"recipientName\":\"Rohan\",\"accountNumber\":\"308187654321\",\"ifscCode\":\"INVALID\",\"amount\":100,\"pin\":\"1234\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Please enter a valid IFSC code."));
    }
}
