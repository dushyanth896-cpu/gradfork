package com.gradfork.ai;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.Test;

import com.gradfork.exception.AiServiceException;

class AiResponseParserTest {

    @Test
    void headingsAndBulletsBecomeSections() {
        String md = "## Recommended Career Direction\n- **Private Jobs** look suitable\n\n## Reasons\n- Good CGPA\n- Has Java skill\n1. numbered item\n";
        List<AiSection> sections = AiResponseParser.parse(md);
        assertEquals(2, sections.size());
        assertEquals("Recommended Career Direction", sections.get(0).getHeading());
        assertEquals("Private Jobs look suitable", sections.get(0).getItems().get(0));
        assertEquals(3, sections.get(1).getItems().size());
        assertEquals("numbered item", sections.get(1).getItems().get(2));
    }

    @Test
    void plainTextWithoutHeadingGetsDefaultHeading() {
        List<AiSection> sections = AiResponseParser.parse("Just some advice.");
        assertEquals(1, sections.size());
        assertEquals("Suggestions", sections.get(0).getHeading());
        assertEquals("Just some advice.", sections.get(0).getText());
    }

    @Test
    void markdownSymbolsAndHtmlAreNotInterpreted() {
        List<AiSection> sections = AiResponseParser.parse("## Reasons\n- `code` and __bold__ <b>x</b>");
        assertEquals("code and bold <b>x</b>", sections.get(0).getItems().get(0)); // React prints this as plain text
    }

    @Test
    void emptyOrOnlyHeadingsAreRejected() {
        assertThrows(AiServiceException.class, () -> AiResponseParser.parse("   \n  "));
        assertThrows(AiServiceException.class, () -> AiResponseParser.parse("## Empty heading"));
    }

    @Test
    void veryLongOutputIsLimited() {
        StringBuilder sb = new StringBuilder("## A\n");
        for (int i = 0; i < 40; i++) {
            sb.append("- item ").append(i).append("\n");
        }
        sb.append("- ").append("x".repeat(5000)).append("\n");
        List<AiSection> sections = AiResponseParser.parse(sb.toString());
        assertEquals(12, sections.get(0).getItems().size());
        assertTrue(sections.get(0).getItems().stream().allMatch(i -> i.length() <= 703));
    }

    // ---- OpenRouterResponseParser ----

    @Test
    void openRouterTextIsExtracted() {
        Map<String, Object> body = new HashMap<>();
        body.put("choices", List.of(Map.of("message", Map.of("role", "assistant", "content", "## Reasons\n- ok"))));
        assertEquals("## Reasons\n- ok", OpenRouterResponseParser.extractText(body));
    }

    @Test
    void openRouterBadShapesGiveFriendlyErrors() {
        assertThrows(AiServiceException.class, () -> OpenRouterResponseParser.extractText(null));
        assertThrows(AiServiceException.class, () -> OpenRouterResponseParser.extractText(Map.of()));
        assertThrows(AiServiceException.class, () -> OpenRouterResponseParser.extractText(Map.of("choices", List.of())));
        assertThrows(AiServiceException.class,
                () -> OpenRouterResponseParser.extractText(Map.of("error", Map.of("message", "bad"))));
        assertThrows(AiServiceException.class, () -> OpenRouterResponseParser.extractText(
                Map.of("choices", List.of(Map.of("message", Map.of("content", "   "))))));
        assertThrows(AiServiceException.class, () -> OpenRouterResponseParser.extractText(
                Map.of("choices", List.of("not a map"))));
        AiServiceException e = assertThrows(AiServiceException.class,
                () -> OpenRouterResponseParser.extractText(Map.of("choices", List.of())));
        assertEquals(502, e.getStatus());
    }

}
