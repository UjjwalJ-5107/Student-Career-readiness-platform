package com.student_success.dto;

import com.student_success.entity.Priority;
import com.student_success.entity.RecommendationStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RecommendationResponseDto {
    private Long id;
    private Long studentId;
    private String category;
    private String action;
    private Priority priority;
    private RecommendationStatus status;
    private LocalDateTime createdAt;
}
