package com.gradfork.ai;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.Test;

import com.gradfork.exception.AiServiceException;

// No real network call is made in these tests.
class OpenRouterClientTest {

    @Test
    void missingApiKeyGives503AndDoesNotCallTheNetwork() {
        OpenRouterClient client = new OpenRouterClient("", "some/model", "http://localhost:1", 1);
        AiServiceException e = assertThrows(AiServiceException.class, () -> client.chat("s", "u"));
        assertEquals(503, e.getStatus());
    }

    @Test
    void openRouterAuthErrorsNeverBecome401ForTheStudent() {
        assertEquals(502, OpenRouterClient.mapStatus(401).getStatus());
        assertEquals(502, OpenRouterClient.mapStatus(403).getStatus());
        assertFalse(OpenRouterClient.mapStatus(401).getMessage().contains("Bearer"));
    }

    @Test
    void otherStatusesAreMapped() {
        assertEquals(429, OpenRouterClient.mapStatus(429).getStatus());
        assertEquals(502, OpenRouterClient.mapStatus(402).getStatus());
        assertEquals(502, OpenRouterClient.mapStatus(500).getStatus());
        assertEquals(502, OpenRouterClient.mapStatus(400).getStatus());
    }

    @Test
    void unreachableServerGivesFriendlyError() {
        // Port 1 on localhost refuses the connection immediately.
        OpenRouterClient client = new OpenRouterClient("test-key", "m", "http://localhost:1", 1);
        AiServiceException e = assertThrows(AiServiceException.class, () -> client.chat("s", "u"));
        assertEquals(502, e.getStatus());
        assertFalse(e.getMessage().contains("test-key"));
    }

}
