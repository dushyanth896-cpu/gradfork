package com.gradfork.exception;

// Thrown when the request is understood but the data is not acceptable -> HTTP 400
public class BadRequestException extends RuntimeException {

    public BadRequestException(String message) {
        super(message);
    }

}
