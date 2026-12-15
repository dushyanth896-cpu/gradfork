package com.gradfork.ai;

import java.util.List;

// One heading of an AI answer, for example "Skills to Improve", with its bullet points and/or paragraph.
public class AiSection {

    private final String heading;
    private final List<String> items;
    private final String text;

    public AiSection(String heading, List<String> items, String text) {
        this.heading = heading;
        this.items = items;
        this.text = text;
    }

    public String getHeading() {
        return heading;
    }

    public List<String> getItems() {
        return items;
    }

    public String getText() {
        return text;
    }

}
