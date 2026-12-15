package com.gradfork.exception;

// Thrown when the data clashes with something that already exists (for example a duplicate email) -> HTTP 409
public class ConflictException extends RuntimeException {

    public ConflictException(String message) {
        super(message);
    }

}
