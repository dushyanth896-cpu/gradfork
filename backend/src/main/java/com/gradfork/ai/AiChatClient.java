package com.gradfork.ai;

// "Something that can answer a prompt". OpenRouterClient is the real one; tests use a fake,
// so the application and its tests never need a real API key.
public interface AiChatClient {

    // Sends the prompts and returns the plain text of the answer. Throws AiServiceException on any problem.
    String chat(String systemPrompt, String userPrompt);

}
