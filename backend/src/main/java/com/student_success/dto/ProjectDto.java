package com.student_success.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProjectDto {
    private Long id;
    private Long studentId;

    @NotBlank(message = "Project title is required")
    @Size(max = 200, message = "Title cannot exceed 200 characters")
    private String title;

    @NotBlank(message = "Domain is required")
    @Size(max = 100, message = "Domain cannot exceed 100 characters")
    private String domain;

    @NotBlank(message = "Technology stack is required")
    private String techStack;

    @NotBlank(message = "Complexity rating is required")
    @Size(max = 50, message = "Complexity cannot exceed 50 characters")
    private String complexity;
}
