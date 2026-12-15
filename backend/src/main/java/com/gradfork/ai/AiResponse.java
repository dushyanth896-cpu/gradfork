package com.gradfork.ai;

import java.util.List;

// What the AI endpoints return to the React app.
public class AiResponse {

    public static final String DISCLAIMER = "These are AI-generated suggestions, not verified facts. "
            + "GradFork cannot guarantee admission or employment. Always check eligibility, fees and dates "
            + "on the official website before you decide.";

    private final List<AiSection> sections;
    private final String model;
    private final String disclaimer = DISCLAIMER;

    public AiResponse(List<AiSection> sections, String model) {
        this.sections = sections;
        this.model = model;
    }

    public List<AiSection> getSections() {
        return sections;
    }

    public String getModel() {
        return model;
    }

    public String getDisclaimer() {
        return disclaimer;
    }

}
