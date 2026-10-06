package com.student_success.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentProfileDto {

    private Long id;
    private Long userId;

    @Email(message = "Invalid email format")
    private String email;

    @NotBlank(message = "Name cannot be empty")
    @Size(max = 150, message = "Name cannot exceed 150 characters")
    private String name;

    @NotBlank(message = "Branch cannot be empty")
    @Size(max = 100, message = "Branch cannot exceed 100 characters")
    private String branch;

    @NotBlank(message = "Batch cannot be empty")
    @Size(max = 32, message = "Batch cannot exceed 32 characters")
    private String batch;

    @NotNull(message = "Semester is required")
    @Min(value = 1, message = "Semester must be between 1 and 12")
    @Max(value = 12, message = "Semester must be between 1 and 12")
    private Integer semester;

    private RollingStatsDto rollingStats;
}
