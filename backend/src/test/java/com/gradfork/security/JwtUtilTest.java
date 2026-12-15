package com.gradfork.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Base64;

import org.junit.jupiter.api.Test;

// Plain JUnit test: no Spring needed, JwtUtil is an ordinary class.
class JwtUtilTest {

    private static final String SECRET = "unit-test-secret-unit-test-secret-1234";

    @Test
    void tokenRoundTripReturnsSameUserId() {
        JwtUtil jwt = new JwtUtil(SECRET, 30);
        String token = jwt.createToken(42);
        assertEquals(3, token.split("\\.").length);
        assertEquals(42, jwt.validateAndGetUserId(token));
    }

    @Test
    void changedPayloadIsRejected() {
        JwtUtil jwt = new JwtUtil(SECRET, 30);
        String[] parts = jwt.createToken(1).split("\\.");
        String fakePayload = Base64.getUrlEncoder().withoutPadding()
                .encodeToString("{\"sub\":\"2\",\"iat\":1,\"exp\":99999999999}".getBytes(StandardCharsets.UTF_8));
        String forged = parts[0] + "." + fakePayload + "." + parts[2];
        assertThrows(InvalidTokenException.class, () -> jwt.validateAndGetUserId(forged));
    }

    @Test
    void tokenSignedWithAnotherSecretIsRejected() {
        String token = new JwtUtil("another-secret-another-secret-123456", 30).createToken(1);
        assertThrows(InvalidTokenException.class, () -> new JwtUtil(SECRET, 30).validateAndGetUserId(token));
    }

    @Test
    void expiredTokenIsRejected() {
        Clock past = Clock.fixed(Instant.parse("2020-01-01T00:00:00Z"), ZoneOffset.UTC);
        String token = new JwtUtil(SECRET, 5, past).createToken(1);
        Clock later = Clock.offset(past, Duration.ofMinutes(6));
        assertThrows(InvalidTokenException.class, () -> new JwtUtil(SECRET, 5, later).validateAndGetUserId(token));
        Clock inside = Clock.offset(past, Duration.ofMinutes(4));
        assertEquals(1, new JwtUtil(SECRET, 5, inside).validateAndGetUserId(token));
    }

    @Test
    void algNoneTokenIsRejected() {
        Base64.Encoder enc = Base64.getUrlEncoder().withoutPadding();
        String header = enc.encodeToString("{\"alg\":\"none\",\"typ\":\"JWT\"}".getBytes(StandardCharsets.UTF_8));
        String payload = enc.encodeToString("{\"sub\":\"1\",\"iat\":1,\"exp\":99999999999}".getBytes(StandardCharsets.UTF_8));
        JwtUtil jwt = new JwtUtil(SECRET, 30);
        assertThrows(InvalidTokenException.class, () -> jwt.validateAndGetUserId(header + "." + payload + "."));
    }

    @Test
    void garbageAndEmptyTokensAreRejected() {
        JwtUtil jwt = new JwtUtil(SECRET, 30);
        assertThrows(InvalidTokenException.class, () -> jwt.validateAndGetUserId(null));
        assertThrows(InvalidTokenException.class, () -> jwt.validateAndGetUserId(""));
        assertThrows(InvalidTokenException.class, () -> jwt.validateAndGetUserId("abc"));
        assertThrows(InvalidTokenException.class, () -> jwt.validateAndGetUserId("a.b.c"));
        assertThrows(InvalidTokenException.class, () -> jwt.validateAndGetUserId("!!!.???.***"));
    }

    @Test
    void shortSecretIsNotAllowed() {
        assertThrows(IllegalArgumentException.class, () -> new JwtUtil("short", 30));
        assertThrows(IllegalArgumentException.class, () -> new JwtUtil(null, 30));
    }

    @Test
    void differentUsersGetDifferentTokens() {
        JwtUtil jwt = new JwtUtil(SECRET, 30);
        assertNotEquals(jwt.createToken(1), jwt.createToken(2));
    }

}
