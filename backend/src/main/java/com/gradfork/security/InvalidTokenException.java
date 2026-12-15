package com.gradfork.security;

// The JWT is missing parts, has a wrong signature, or has expired.
public class InvalidTokenException extends RuntimeException {

    public InvalidTokenException(String message) {
        super(message);
    }

}
