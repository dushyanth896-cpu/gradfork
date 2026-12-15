package com.gradfork.exception;

// Thrown when the AI service (OpenRouter) cannot give a usable answer.
// "status" is the HTTP status that GradFork sends to the browser (not the one OpenRouter sent).
public class AiServiceException extends RuntimeException {

    private final int status;

    public AiServiceException(int status, String message) {
        super(message);
        this.status = status;
    }

    public int getStatus() {
        return status;
    }

}
