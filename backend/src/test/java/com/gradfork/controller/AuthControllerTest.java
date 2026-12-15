package com.gradfork.controller;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import com.gradfork.bean.AuthResponse;
import com.gradfork.bean.LoginRequest;
import com.gradfork.bean.RegisterRequest;
import com.gradfork.bean.UserBean;
import com.gradfork.dao.UserDao;
import com.gradfork.exception.BadRequestException;
import com.gradfork.exception.ConflictException;
import com.gradfork.exception.UnauthorizedException;
import com.gradfork.security.JwtUtil;

@ExtendWith(MockitoExtension.class)
class AuthControllerTest {

    @Mock
    private UserDao userDao;

    @InjectMocks
    private AuthController controller;

    private final PasswordEncoder encoder = new BCryptPasswordEncoder(4); // low cost = fast test
    private final JwtUtil jwtUtil = new JwtUtil("controller-test-secret-controller-test-1", 30);

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(controller, "passwordEncoder", encoder);
        ReflectionTestUtils.setField(controller, "jwtUtil", jwtUtil);
    }

    private RegisterRequest register(String email, String password, String confirm) {
        RegisterRequest r = new RegisterRequest();
        r.setFullName("Asha Kumar");
        r.setEmail(email);
        r.setPassword(password);
        r.setConfirmPassword(confirm);
        return r;
    }

    @Test
    void registerStoresBcryptHashNotThePassword() {
        when(userDao.existsByEmail("asha@example.com")).thenReturn(false);
        controller.register(register(" Asha@Example.com ", "Passw0rd123", "Passw0rd123"));

        ArgumentCaptor<UserBean> saved = ArgumentCaptor.forClass(UserBean.class);
        verify(userDao).save(saved.capture());
        assertEquals("asha@example.com", saved.getValue().getEmail());
        assertTrue(saved.getValue().getPasswordHash().startsWith("$2"));
        assertTrue(encoder.matches("Passw0rd123", saved.getValue().getPasswordHash()));
    }

    @Test
    void registerRejectsPasswordMismatch() {
        assertThrows(BadRequestException.class, () -> controller.register(register("a@b.com", "Passw0rd123", "Different1")));
        verify(userDao, never()).save(any());
    }

    @Test
    void registerRejectsDuplicateEmail() {
        when(userDao.existsByEmail("asha@example.com")).thenReturn(true);
        assertThrows(ConflictException.class,
                () -> controller.register(register("asha@example.com", "Passw0rd123", "Passw0rd123")));
        verify(userDao, never()).save(any());
    }

    private UserBean existingUser() {
        UserBean u = new UserBean();
        u.setId(7);
        u.setFullName("Asha Kumar");
        u.setEmail("asha@example.com");
        u.setPasswordHash(encoder.encode("Passw0rd123"));
        return u;
    }

    private LoginRequest login(String email, String password) {
        LoginRequest l = new LoginRequest();
        l.setEmail(email);
        l.setPassword(password);
        return l;
    }

    @Test
    void loginReturnsValidJwtForCorrectPassword() {
        when(userDao.findByEmail("asha@example.com")).thenReturn(Optional.of(existingUser()));
        AuthResponse response = controller.login(login("ASHA@example.com", "Passw0rd123"));
        assertNotNull(response.getToken());
        assertEquals(7, jwtUtil.validateAndGetUserId(response.getToken()));
        assertEquals("Asha Kumar", response.getFullName());
    }

    @Test
    void wrongPasswordAndUnknownEmailGiveTheSameError() {
        when(userDao.findByEmail("asha@example.com")).thenReturn(Optional.of(existingUser()));
        when(userDao.findByEmail("nobody@example.com")).thenReturn(Optional.empty());
        UnauthorizedException wrong = assertThrows(UnauthorizedException.class,
                () -> controller.login(login("asha@example.com", "WrongPass1")));
        UnauthorizedException unknown = assertThrows(UnauthorizedException.class,
                () -> controller.login(login("nobody@example.com", "Passw0rd123")));
        assertEquals(wrong.getMessage(), unknown.getMessage());
    }

}
