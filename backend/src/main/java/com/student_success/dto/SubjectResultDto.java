package com.student_success.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SubjectResultDto {
    private Long id;
    private Long studentId;

    @NotNull(message = "Semester is required")
    @Min(value = 1, message = "Semester must be between 1 and 12")
    @Max(value = 12, message = "Semester must be between 1 and 12")
    private Integer semester;

    @NotBlank(message = "Subject name is required")
    @Size(max = 150, message = "Subject name cannot exceed 150 characters")
    private String subject;

    @NotNull(message = "Marks are required")
    @DecimalMin(value = "0.00", message = "Marks cannot be negative")
    @DecimalMax(value = "100.00", message = "Marks cannot exceed 100.00")
    private BigDecimal marks;

    @NotBlank(message = "Grade is required")
    @Size(max = 10, message = "Grade cannot exceed 10 characters")
    private String grade;
}
