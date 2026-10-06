package com.student_success.controller;

import com.student_success.dto.RecommendationResponseDto;
import com.student_success.entity.Priority;
import com.student_success.entity.RecommendationStatus;
import com.student_success.security.CustomUserPrincipal;
import com.student_success.service.RecommendationService;
import com.student_success.service.StudentService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.ResponseEntity;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class RecommendationControllerTest {

    @Mock
    private RecommendationService recommendationService;

    @Mock
    private StudentService studentService;

    private RecommendationController recommendationController;

    @BeforeEach
    void setUp() {
        recommendationController = new RecommendationController(recommendationService, studentService);
    }

    @Test
    void shouldGetRecommendationsForAuthenticatedStudent() {
        CustomUserPrincipal principal = CustomUserPrincipal.builder()
                .userId(10L)
                .studentId(5L)
                .email("student@test.com")
                .build();

        RecommendationResponseDto dto = RecommendationResponseDto.builder()
                .id(1L)
                .studentId(5L)
                .category("DSA")
                .action("Complete arrays, strings and graph practice plan")
                .priority(Priority.HIGH)
                .status(RecommendationStatus.PENDING)
                .build();

        when(recommendationService.getRecommendations(5L)).thenReturn(List.of(dto));

        ResponseEntity<List<RecommendationResponseDto>> response = recommendationController.getRecommendations(principal, null);

        assertNotNull(response);
        assertEquals(200, response.getStatusCode().value());
        assertNotNull(response.getBody());
        assertEquals(1, response.getBody().size());
        assertEquals("Complete arrays, strings and graph practice plan", response.getBody().get(0).getAction());
        verify(recommendationService).getRecommendations(5L);
    }

    @Test
    void shouldGetRecommendationsByQueryParam() {
        when(recommendationService.getRecommendations(7L)).thenReturn(List.of());

        ResponseEntity<List<RecommendationResponseDto>> response = recommendationController.getRecommendations(null, 7L);

        assertNotNull(response);
        assertEquals(200, response.getStatusCode().value());
        verify(recommendationService).getRecommendations(7L);
    }

    @Test
    void shouldMarkRecommendationAsCompletedOnPatch() {
        RecommendationResponseDto dto = RecommendationResponseDto.builder()
                .id(15L)
                .status(RecommendationStatus.COMPLETED)
                .action("Complete arrays, strings and graph practice plan")
                .build();

        when(recommendationService.updateStatus(15L, RecommendationStatus.COMPLETED)).thenReturn(dto);

        ResponseEntity<RecommendationResponseDto> response = recommendationController.updateStatus(15L, null, null);

        assertNotNull(response);
        assertEquals(200, response.getStatusCode().value());
        assertNotNull(response.getBody());
        assertEquals(RecommendationStatus.COMPLETED, response.getBody().getStatus());
        verify(recommendationService).updateStatus(15L, RecommendationStatus.COMPLETED);
    }
}