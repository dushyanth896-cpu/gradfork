package com.gradfork.security;

import java.nio.charset.StandardCharsets;
import java.security.InvalidKeyException;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Clock;
import java.util.Base64;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

/**
 * Creates and checks JWT tokens (HS256) using only classes that come with Java.
 *
 * A JWT is three Base64URL parts joined by dots:   header . payload . signature
 *   header    = {"alg":"HS256","typ":"JWT"}
 *   payload   = {"sub":"<user id>","iat":<seconds>,"exp":<seconds>}
 *   signature = HMAC-SHA256(header + "." + payload, secret)
 * Anyone can READ a JWT, but nobody can change it without the secret, because the signature would no longer match.
 * So: never put passwords or private data in the payload.
 *
 * (A library such as jjwt does the same job. Writing it by hand keeps every step visible for the viva.)
 */
public class JwtUtil {

    private static final String HEADER_JSON = "{\"alg\":\"HS256\",\"typ\":\"JWT\"}";
    private static final Pattern SUB = Pattern.compile("\"sub\"\\s*:\\s*\"(\\d{1,10})\"");
    private static final Pattern EXP = Pattern.compile("\"exp\"\\s*:\\s*(\\d{1,12})");

    private final byte[] key;
    private final long expirationSeconds;
    private final Clock clock;

    public JwtUtil(String secret, long expirationMinutes) {
        this(secret, expirationMinutes, Clock.systemUTC());
    }

    public JwtUtil(String secret, long expirationMinutes, Clock clock) {
        if (secret == null || secret.getBytes(StandardCharsets.UTF_8).length < 32) {
            throw new IllegalArgumentException("JWT_SECRET must be at least 32 characters long.");
        }
        if (expirationMinutes <= 0) {
            throw new IllegalArgumentException("jwt.expiration-minutes must be greater than 0.");
        }
        this.key = secret.getBytes(StandardCharsets.UTF_8);
        this.expirationSeconds = expirationMinutes * 60;
        this.clock = clock;
    }

    public long getExpirationMinutes() {
        return expirationSeconds / 60;
    }

    // Build a signed token for this user id.
    public String createToken(int userId) {
        long now = clock.instant().getEpochSecond();
        String payloadJson = "{\"sub\":\"" + userId + "\",\"iat\":" + now + ",\"exp\":" + (now + expirationSeconds) + "}";
        String unsigned = encode(HEADER_JSON) + "." + encode(payloadJson);
        return unsigned + "." + sign(unsigned);
    }

    // Check signature and expiry. Returns the user id, or throws InvalidTokenException.
    public int validateAndGetUserId(String token) {
        if (token == null || token.isBlank()) {
            throw new InvalidTokenException("Token is missing.");
        }
        String[] parts = token.split("\\.", -1);
        if (parts.length != 3) {
            throw new InvalidTokenException("Token format is wrong.");
        }

        // 1. The header must be exactly ours (this also rejects "alg":"none" tricks).
        if (!HEADER_JSON.equals(decode(parts[0]))) {
            throw new InvalidTokenException("Token header is not accepted.");
        }

        // 2. The signature must match (constant-time comparison).
        byte[] expected = signBytes(parts[0] + "." + parts[1]);
        byte[] given;
        try {
            given = Base64.getUrlDecoder().decode(parts[2]);
        } catch (IllegalArgumentException e) {
            throw new InvalidTokenException("Token signature is not valid.");
        }
        if (!MessageDigest.isEqual(expected, given)) {
            throw new InvalidTokenException("Token signature does not match.");
        }

        // 3. Only now (the payload is trusted) read the values and check expiry.
        String payload = decode(parts[1]);
        Matcher exp = EXP.matcher(payload);
        Matcher sub = SUB.matcher(payload);
        if (!exp.find() || !sub.find()) {
            throw new InvalidTokenException("Token content is wrong.");
        }
        if (Long.parseLong(exp.group(1)) <= clock.instant().getEpochSecond()) {
            throw new InvalidTokenException("Token has expired.");
        }
        return Integer.parseInt(sub.group(1));
    }

    private static String encode(String text) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(text.getBytes(StandardCharsets.UTF_8));
    }

    private static String decode(String part) {
        try {
            return new String(Base64.getUrlDecoder().decode(part), StandardCharsets.UTF_8);
        } catch (IllegalArgumentException e) {
            throw new InvalidTokenException("Token is not valid Base64.");
        }
    }

    private String sign(String text) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(signBytes(text));
    }

    private byte[] signBytes(String text) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(key, "HmacSHA256"));
            return mac.doFinal(text.getBytes(StandardCharsets.UTF_8));
        } catch (NoSuchAlgorithmException | InvalidKeyException e) {
            throw new IllegalStateException("HmacSHA256 is not available", e);
        }
    }

}
