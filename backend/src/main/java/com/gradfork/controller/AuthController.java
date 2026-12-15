package com.gradfork.controller;

import java.time.LocalDateTime;
import java.util.Locale;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import com.gradfork.bean.AuthResponse;
import com.gradfork.bean.LoginRequest;
import com.gradfork.bean.RegisterRequest;
import com.gradfork.bean.UserBean;
import com.gradfork.dao.UserDao;
import com.gradfork.exception.BadRequestException;
import com.gradfork.exception.ConflictException;
import com.gradfork.exception.UnauthorizedException;
import com.gradfork.security.JwtUtil;

import jakarta.validation.Valid;

// Public endpoints: register and login.
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private UserDao userDao;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    // POST /api/auth/register
    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, String> register(@Valid @RequestBody RegisterRequest request) {
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new BadRequestException("Password and confirm password do not match");
        }
        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);
        if (userDao.existsByEmail(email)) {
            throw new ConflictException("An account with this email already exists");
        }

        UserBean user = new UserBean();
        user.setFullName(request.getFullName().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword())); // BCrypt, never the plain password
        user.setCreatedAt(LocalDateTime.now());
        userDao.save(user);

        return Map.of("message", "Account created. Please log in.");
    }

    // POST /api/auth/login
    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);
        UserBean user = userDao.findByEmail(email).orElse(null);

        // The same message for "no such email" and "wrong password", so the API does not reveal which emails exist.
        if (user == null || !passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new UnauthorizedException("Invalid email or password");
        }

        String token = jwtUtil.createToken(user.getId());
        return new AuthResponse(token, jwtUtil.getExpirationMinutes(), user.getId(), user.getFullName(),
                user.getEmail());
    }

}
