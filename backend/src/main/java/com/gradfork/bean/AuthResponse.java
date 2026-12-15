package com.gradfork.bean;

// What login returns: the JWT plus basic (non-secret) user information.
public class AuthResponse {

    private final String token;
    private final String tokenType = "Bearer";
    private final long expiresInMinutes;
    private final int userId;
    private final String fullName;
    private final String email;

    public AuthResponse(String token, long expiresInMinutes, int userId, String fullName, String email) {
        this.token = token;
        this.expiresInMinutes = expiresInMinutes;
        this.userId = userId;
        this.fullName = fullName;
        this.email = email;
    }

    public String getToken() {
        return token;
    }

    public String getTokenType() {
        return tokenType;
    }

    public long getExpiresInMinutes() {
        return expiresInMinutes;
    }

    public int getUserId() {
        return userId;
    }

    public String getFullName() {
        return fullName;
    }

    public String getEmail() {
        return email;
    }

}
