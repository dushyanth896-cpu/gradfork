package com.gradfork.ai;

import java.util.List;
import java.util.Map;

import com.gradfork.exception.AiServiceException;

// Takes the JSON that OpenRouter returned (already turned into Maps/Lists) and extracts the answer text.
// Shape:  { "choices": [ { "message": { "content": "..." } } ] }   or   { "error": { "message": "..." } }
public class OpenRouterResponseParser {

    private OpenRouterResponseParser() {
    }

    public static String extractText(Map<String, Object> body) {
        if (body == null) {
            throw new AiServiceException(502, "The AI service returned an empty response. Please try again.");
        }
        if (body.get("error") != null) {
            throw new AiServiceException(502, "The AI service reported a problem. Please try again later.");
        }
        Object choices = body.get("choices");
        if (!(choices instanceof List<?> list) || list.isEmpty() || !(list.get(0) instanceof Map<?, ?> first)) {
            throw new AiServiceException(502, "The AI service returned an unexpected response. Please try again.");
        }
        Object message = first.get("message");
        if (!(message instanceof Map<?, ?> messageMap)) {
            throw new AiServiceException(502, "The AI service returned an unexpected response. Please try again.");
        }
        Object content = messageMap.get("content");
        if (!(content instanceof String text) || text.isBlank()) {
            throw new AiServiceException(502, "The AI service returned an empty response. Please try again.");
        }
        return text;
    }

}
