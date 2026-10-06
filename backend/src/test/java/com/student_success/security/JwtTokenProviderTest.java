package com.student_success.security;

import com.student_success.entity.Role;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.*;

class JwtTokenProviderTest {

    private JwtTokenProvider tokenProvider;
    private final String secretKey = "404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970";
    private final long expirationMs = 3600000; // 1 hour

    @BeforeEach
    void setUp() {
        tokenProvider = new JwtTokenProvider();
        ReflectionTestUtils.setField(tokenProvider, "jwtSecret", secretKey);
        ReflectionTestUtils.setField(tokenProvider, "jwtExpirationMs", expirationMs);
        tokenProvider.init();
    }

    @Test
    void shouldGenerateAndValidateTokenSuccessfully() {
        String token = tokenProvider.generateToken("student@example.com", 1L, Role.STUDENT, 10L);

        assertNotNull(token);
        assertTrue(tokenProvider.validateToken(token));
        assertEquals("student@example.com", tokenProvider.getUsernameFromToken(token));
        assertEquals(1L, tokenProvider.getUserIdFromToken(token));
        assertEquals("STUDENT", tokenProvider.getRoleFromToken(token));
        assertEquals(10L, tokenProvider.getStudentIdFromToken(token));
    }

    @Test
    void shouldFailValidationForTamperedToken() {
        String token = tokenProvider.generateToken("student@example.com", 1L, Role.STUDENT, 10L);
        String tamperedToken = token + "corrupted";

        assertFalse(tokenProvider.validateToken(tamperedToken));
    }

    @Test
    void shouldFailValidationForExpiredToken() {
        JwtTokenProvider shortLivedProvider = new JwtTokenProvider();
        ReflectionTestUtils.setField(shortLivedProvider, "jwtSecret", secretKey);
        ReflectionTestUtils.setField(shortLivedProvider, "jwtExpirationMs", -1000L); // already expired
        shortLivedProvider.init();

        String expiredToken = shortLivedProvider.generateToken("student@example.com", 1L, Role.STUDENT, 10L);
        assertFalse(tokenProvider.validateToken(expiredToken));
    }
}
