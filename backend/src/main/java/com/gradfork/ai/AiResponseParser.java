package com.gradfork.ai;

import java.util.ArrayList;
import java.util.List;

import com.gradfork.exception.AiServiceException;

// Turns the AI's Markdown ("## Heading" + "- bullet" lines) into AiSection objects that React shows in cards.
public class AiResponseParser {

    private static final int MAX_SECTIONS = 8;
    private static final int MAX_ITEMS = 12;
    private static final int MAX_LENGTH = 700;

    private AiResponseParser() {
    }

    public static List<AiSection> parse(String markdown) {
        List<AiSection> sections = new ArrayList<>();
        String heading = null;
        List<String> items = new ArrayList<>();
        StringBuilder text = new StringBuilder();

        for (String rawLine : markdown.split("\\r?\\n")) {
            String line = rawLine.trim();
            if (line.isEmpty()) {
                continue;
            }
            if (line.startsWith("#")) {
                addSection(sections, heading, items, text);
                heading = cleanText(line.replaceFirst("^#+\\s*", ""));
                items = new ArrayList<>();
                text = new StringBuilder();
            } else if (line.matches("^([-*•]|\\d+[.)])\\s+.*")) {
                if (items.size() < MAX_ITEMS) {
                    items.add(limit(cleanText(line.replaceFirst("^([-*•]|\\d+[.)])\\s+", ""))));
                }
            } else {
                if (text.length() > 0) {
                    text.append(' ');
                }
                text.append(cleanText(line));
            }
        }
        addSection(sections, heading, items, text);

        if (sections.isEmpty()) {
            throw new AiServiceException(502, "The AI service returned an empty response. Please try again.");
        }
        return sections;
    }

    private static void addSection(List<AiSection> sections, String heading, List<String> items, StringBuilder text) {
        if (items.isEmpty() && text.length() == 0) {
            return; // heading without content (or nothing yet)
        }
        if (sections.size() >= MAX_SECTIONS) {
            return;
        }
        String title = (heading == null || heading.isBlank()) ? "Suggestions" : limit(heading);
        sections.add(new AiSection(title, items, limit(text.toString())));
    }

    // Remove Markdown bold/italics/backticks. React shows plain text, so no HTML or Markdown is ever rendered.
    private static String cleanText(String s) {
        return s.replace("**", "").replace("__", "").replace("`", "").trim();
    }

    private static String limit(String s) {
        return s.length() > MAX_LENGTH ? s.substring(0, MAX_LENGTH) + "..." : s;
    }

}
