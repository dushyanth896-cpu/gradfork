package com.gradfork.security;

import java.io.IOException;
import java.util.List;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import com.gradfork.dao.UserDao;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

/**
 * Runs once for every request. If the request has "Authorization: Bearer <token>" and the token is valid,
 * the user id inside the token is stored in the SecurityContext. Controllers then read the id from there.
 * If the token is missing or bad, nothing is stored and Spring Security answers 401 for protected URLs.
 */
public class JwtAuthFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;
    private final UserDao userDao;

    public JwtAuthFilter(JwtUtil jwtUtil, UserDao userDao) {
        this.jwtUtil = jwtUtil;
        this.userDao = userDao;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            String token = header.substring(7).trim();
            try {
                int userId = jwtUtil.validateAndGetUserId(token);
                // A token for an account that no longer exists is rejected as well.
                if (userDao.existsById(userId)) {
                    UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                            Integer.valueOf(userId), null, List.of());
                    SecurityContextHolder.getContext().setAuthentication(authentication);
                }
            } catch (InvalidTokenException e) {
                // Not logged in. The token itself is not written to the log.
                logger.debug("Rejected a JWT: " + e.getMessage());
            }
        }
        chain.doFilter(request, response);
    }

}
