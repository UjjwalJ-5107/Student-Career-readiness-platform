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
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;
    private final AuthenticationManager authenticationManager;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email is already registered: " + request.getEmail());
        }

        Role role = request.getRole() != null ? request.getRole() : Role.STUDENT;

        User user = User.builder()
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(role)
                .build();

        User savedUser = userRepository.save(user);
        Long studentId = null;

        if (role == Role.STUDENT) {
            String name = request.getName() != null && !request.getName().isBlank() ? request.getName() : "Student";
            String branch = request.getBranch() != null && !request.getBranch().isBlank() ? request.getBranch() : "General";
            String batch = request.getBatch() != null && !request.getBatch().isBlank() ? request.getBatch() : "Default";
            int semester = request.getSemester() != null ? request.getSemester() : 1;

            Student student = Student.builder()
                    .user(savedUser)
                    .name(name)
                    .branch(branch)
                    .batch(batch)
                    .semester(semester)
                    .build();

            Student savedStudent = studentRepository.save(student);
            studentId = savedStudent.getId();
        }

        String token = tokenProvider.generateToken(savedUser.getEmail(), savedUser.getId(), savedUser.getRole(), studentId);

        log.info("User registered successfully with ID: {} and role: {}", savedUser.getId(), savedUser.getRole());

        return AuthResponse.builder()
                .token(token)
                .tokenType("Bearer")
                .userId(savedUser.getId())
                .email(savedUser.getEmail())
                .role(savedUser.getRole())
                .studentId(studentId)
                .message("Registration successful")
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        CustomUserPrincipal principal = (CustomUserPrincipal) authentication.getPrincipal();
        String token = tokenProvider.generateToken(authentication);

        log.info("User logged in successfully: {}", principal.getEmail());

        return AuthResponse.builder()
                .token(token)
                .tokenType("Bearer")
                .userId(principal.getUserId())
                .email(principal.getEmail())
                .role(principal.getRole())
                .studentId(principal.getStudentId())
                .message("Login successful")
                .build();
    }
}
