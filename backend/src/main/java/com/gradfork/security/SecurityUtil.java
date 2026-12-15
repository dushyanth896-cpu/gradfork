package com.gradfork.security;

import org.springframework.security.core.Authentication;

// Small helper used by controllers: "who is the logged-in user?" The answer always comes from the verified JWT,
// never from the request body or URL, so a user cannot pretend to be somebody else.
public class SecurityUtil {

    private SecurityUtil() {
    }

    public static int userId(Authentication authentication) {
        if (authentication == null || !(authentication.getPrincipal() instanceof Integer id)) {
            throw new InvalidTokenException("Not logged in.");
        }
        return id;
    }

}
