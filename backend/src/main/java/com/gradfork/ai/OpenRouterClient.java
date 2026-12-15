package com.gradfork.ai;

import java.net.SocketTimeoutException;
import java.net.http.HttpTimeoutException;
import java.time.Duration;
import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import com.gradfork.exception.AiServiceException;

/**
 * Talks to OpenRouter (https://openrouter.ai). This runs ONLY on the server:
 * the API key is read from the environment variable OPENROUTER_API_KEY and is never sent to the browser.
 *
 * Every failure is turned into an AiServiceException with a friendly message, so the rest of GradFork keeps working.
 */
@Component
public class OpenRouterClient implements AiChatClient {

    private static final Logger log = LoggerFactory.getLogger(OpenRouterClient.class);

    private final String apiKey;
    private final String model;
    private final RestClient restClient;

    public OpenRouterClient(@Value("${openrouter.api-key:}") String apiKey,
            @Value("${openrouter.model}") String model,
            @Value("${openrouter.base-url}") String baseUrl,
            @Value("${openrouter.timeout-seconds:30}") int timeoutSeconds) {
        this.apiKey = apiKey == null ? "" : apiKey.trim();
        this.model = model;

        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(10));
        factory.setReadTimeout(Duration.ofSeconds(timeoutSeconds));
        this.restClient = RestClient.builder().baseUrl(baseUrl).requestFactory(factory).build();
    }

    public String getModel() {
        return model;
    }

    @Override
    public String chat(String systemPrompt, String userPrompt) {
        if (apiKey.isEmpty()) {
            throw new AiServiceException(503,
                    "AI suggestions are not set up on this server (OPENROUTER_API_KEY is missing). The rest of GradFork still works.");
        }

        // Plain Maps become the JSON body. Only the prompts are sent: no password, no token, no email.
        Map<String, Object> body = Map.of(
                "model", model,
                "messages", List.of(
                        Map.of("role", "system", "content", systemPrompt),
                        Map.of("role", "user", "content", userPrompt)),
                "max_tokens", 1200,
                "temperature", 0.4);

        try {
            Map<String, Object> response = restClient.post()
                    .uri("/chat/completions")
                    .contentType(MediaType.APPLICATION_JSON)
                    .header("Authorization", "Bearer " + apiKey)
                    .header("X-Title", "GradFork")
                    .body(body)
                    .retrieve()
                    .onStatus(status -> status.isError(), (request, res) -> {
                        throw mapStatus(res.getStatusCode().value());
                    })
                    .body(new ParameterizedTypeReference<Map<String, Object>>() {
                    });
            return OpenRouterResponseParser.extractText(response);
        } catch (AiServiceException e) {
            throw e;
        } catch (RestClientException e) {
            if (isTimeout(e)) {
                throw new AiServiceException(504, "The AI service took too long to answer. Please try again.");
            }
            // The exception text is not copied to the browser; it could contain request details.
            log.warn("OpenRouter request failed: {}", e.getClass().getSimpleName());
            throw new AiServiceException(502, "Could not reach the AI service. Check the internet connection and try again.");
        }
    }

    // OpenRouter status -> the status and message that GradFork reports.
    // 401/403 from OpenRouter means OUR key is wrong, so it must NOT become a 401 for the logged-in student.
    static AiServiceException mapStatus(int status) {
        if (status == 401 || status == 403) {
            return new AiServiceException(502, "The AI service rejected the server's API key. Please contact the administrator.");
        }
        if (status == 402) {
            return new AiServiceException(502, "The AI service account has no credit left. Please contact the administrator.");
        }
        if (status == 429) {
            return new AiServiceException(429, "The AI service is receiving too many requests. Please wait a minute and try again.");
        }
        if (status >= 500) {
            return new AiServiceException(502, "The AI service is temporarily unavailable. Please try again later.");
        }
        return new AiServiceException(502, "The AI service could not process the request.");
    }

    private boolean isTimeout(Throwable e) {
        while (e != null) {
            if (e instanceof SocketTimeoutException || e instanceof HttpTimeoutException) {
                return true;
            }
            e = e.getCause();
        }
        return false;
    }

}
