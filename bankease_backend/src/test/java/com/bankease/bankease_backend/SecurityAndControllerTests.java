package com.bankease.bankease_backend;

import com.bankease.bankease_backend.config.SecurityConfig;
import com.bankease.bankease_backend.controller.BankingController;
import com.bankease.bankease_backend.controller.TestController;
import com.bankease.bankease_backend.exception.GlobalExceptionHandler;
import com.bankease.bankease_backend.repository.BankAccountRepo;
import com.bankease.bankease_backend.repository.TransactionRepo;
import com.bankease.bankease_backend.repository.UserRepo;
import com.bankease.bankease_backend.security.JwtAuthFilter;
import com.bankease.bankease_backend.service.BankingService;
import com.bankease.bankease_backend.service.JwtService;
import com.bankease.bankease_backend.service.UserService;
import jakarta.servlet.Filter;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.PropertySource;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestExecutionListeners;
import org.springframework.test.context.junit.jupiter.web.SpringJUnitWebConfig;
import org.springframework.test.context.support.DependencyInjectionTestExecutionListener;
import org.springframework.test.context.web.ServletTestExecutionListener;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import org.springframework.web.servlet.config.annotation.EnableWebMvc;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringJUnitWebConfig(classes = SecurityAndControllerTests.TestWebConfig.class)
@TestExecutionListeners(
        listeners = {ServletTestExecutionListener.class, DependencyInjectionTestExecutionListener.class},
        mergeMode = TestExecutionListeners.MergeMode.REPLACE_DEFAULTS
)
class SecurityAndControllerTests {

    @Configuration
    @EnableWebMvc
    @PropertySource("classpath:application.properties")
    @Import({
            SecurityConfig.class,
            JwtAuthFilter.class,
            JwtService.class,
            UserService.class,
            BankingService.class,
            TestController.class,
            BankingController.class,
            GlobalExceptionHandler.class
    })
    static class TestWebConfig {
        @Bean
        InMemoryRepositories inMemoryRepositories() {
            return new InMemoryRepositories();
        }

        @Bean
        UserRepo userRepo(InMemoryRepositories repos) {
            return repos.userRepo();
        }

        @Bean
        BankAccountRepo bankAccountRepo(InMemoryRepositories repos) {
            return repos.bankAccountRepo();
        }

        @Bean
        TransactionRepo transactionRepo(InMemoryRepositories repos) {
            return repos.transactionRepo();
        }
    }

    @Autowired
    private WebApplicationContext wac;

    @Autowired
    @Qualifier("springSecurityFilterChain")
    private Filter springSecurityFilterChain;

    @Autowired
    private InMemoryRepositories repos;

    private MockMvc mockMvc;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @BeforeEach
    void setUp() {
        repos.clear();
        mockMvc = MockMvcBuilders.webAppContextSetup(wac)
                .addFilters(springSecurityFilterChain)
                .build();
    }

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
    void fullAuthAndBankingFlowViaHttpEndpoints() throws Exception {
        // 1. Register user
        MvcResult registerResult = mockMvc.perform(post("/api/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Aditya Prasad\",\"email\":\"aditya@example.com\",\"password\":\"password123\",\"phoneNumber\":\"9876543210\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.email").value("aditya@example.com"))
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andReturn();

        JsonNode registerJson = objectMapper.readTree(registerResult.getResponse().getContentAsString());
        String token = registerJson.get("token").asString();

        // 2. Access protected profile with JWT
        mockMvc.perform(get("/api/profile")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Aditya Prasad"))
                .andExpect(jsonPath("$.hasPin").value(false));

        // 3. Get accounts (auto-created primary account)
        MvcResult accountsResult = mockMvc.perform(get("/api/accounts")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].type").value("Savings Account"))
                .andReturn();

        long accountId = objectMapper.readTree(accountsResult.getResponse().getContentAsString())
                .get(0).get("id").asLong();

        // 4. Deposit money
        mockMvc.perform(post("/api/transactions/deposit")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"accountId\":" + accountId + ",\"amount\":2500,\"description\":\"Initial Deposit\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.balanceAfter").value(2500));

        // 5. Set 4-digit PIN
        mockMvc.perform(put("/api/settings/pin")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"newPin\":\"4321\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.hasPin").value(true));

        // 6. Transfer money
        mockMvc.perform(post("/api/transactions/transfer")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fromAccountId\":" + accountId + ",\"recipientName\":\"Rohan\",\"accountNumber\":\"308199998888\",\"ifscCode\":\"BNKE0001234\",\"amount\":500,\"pin\":\"4321\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.balanceAfter").value(2000));

        // 7. Dashboard reflects updated balance and transactions
        mockMvc.perform(get("/api/dashboard")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalBalance").value(2000))
                .andExpect(jsonPath("$.recentTransactions.length()").value(2));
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
    void loginRejectsWrongCredentialsWith401() throws Exception {
        mockMvc.perform(post("/api/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"missing@example.com\",\"password\":\"password123\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Invalid email or password."));
    }
}
