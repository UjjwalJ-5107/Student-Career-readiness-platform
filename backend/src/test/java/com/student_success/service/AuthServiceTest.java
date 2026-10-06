package com.student_success.service;

import com.student_success.dto.AuthResponse;
import com.student_success.dto.LoginRequest;
import com.student_success.dto.RegisterRequest;
import com.student_success.entity.Role;
import com.student_success.entity.Student;
import com.student_success.entity.User;
import com.student_success.repository.StudentRepository;
import com.student_success.repository.UserRepository;
import com.student_success.security.CustomUserPrincipal;
import com.student_success.security.JwtTokenProvider;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Collections;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private StudentRepository studentRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtTokenProvider tokenProvider;

    @Mock
    private AuthenticationManager authenticationManager;

    @InjectMocks
    private AuthService authService;

    @Test
    void shouldRegisterStudentSuccessfully() {
        RegisterRequest request = RegisterRequest.builder()
                .email("student@test.com")
                .password("plainSecret123")
                .name("Alex Smith")
                .branch("Computer Science")
                .batch("2023-2027")
                .semester(1)
                .role(Role.STUDENT)
                .build();

        User savedUser = User.builder()
                .id(1L)
                .email("student@test.com")
                .passwordHash("hashedSecret123")
                .role(Role.STUDENT)
                .build();

        Student savedStudent = Student.builder()
                .id(10L)
                .user(savedUser)
                .name("Alex Smith")
                .branch("Computer Science")
                .batch("2023-2027")
                .semester(1)
                .build();

        when(userRepository.existsByEmail("student@test.com")).thenReturn(false);
        when(passwordEncoder.encode("plainSecret123")).thenReturn("hashedSecret123");
        when(userRepository.save(any(User.class))).thenReturn(savedUser);
        when(studentRepository.save(any(Student.class))).thenReturn(savedStudent);
        when(tokenProvider.generateToken("student@test.com", 1L, Role.STUDENT, 10L)).thenReturn("mock.jwt.token");

        AuthResponse response = authService.register(request);

        assertNotNull(response);
        assertEquals("mock.jwt.token", response.getToken());
        assertEquals("Bearer", response.getTokenType());
        assertEquals(1L, response.getUserId());
        assertEquals(10L, response.getStudentId());
        assertEquals("student@test.com", response.getEmail());
        assertEquals(Role.STUDENT, response.getRole());
    }

    @Test
    void shouldThrowWhenEmailAlreadyRegistered() {
        RegisterRequest request = RegisterRequest.builder()
                .email("existing@test.com")
                .password("password")
                .build();

        when(userRepository.existsByEmail("existing@test.com")).thenReturn(true);

        assertThrows(IllegalArgumentException.class, () -> authService.register(request));
    }

    @Test
    void shouldLoginSuccessfully() {
        LoginRequest request = LoginRequest.builder()
                .email("student@test.com")
                .password("password")
                .build();

        CustomUserPrincipal principal = CustomUserPrincipal.builder()
                .userId(1L)
                .email("student@test.com")
                .role(Role.STUDENT)
                .studentId(10L)
                .authorities(Collections.emptyList())
                .build();

        Authentication auth = mock(Authentication.class);
        when(auth.getPrincipal()).thenReturn(principal);
        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class))).thenReturn(auth);
        when(tokenProvider.generateToken(auth)).thenReturn("mock.login.jwt");

        AuthResponse response = authService.login(request);

        assertNotNull(response);
        assertEquals("mock.login.jwt", response.getToken());
        assertEquals(1L, response.getUserId());
        assertEquals(10L, response.getStudentId());
    }
}
