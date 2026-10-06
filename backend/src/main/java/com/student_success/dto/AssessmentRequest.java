package com.student_success.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AssessmentRequest {

    private Long studentId;

    @NotBlank(message = "Assessment category is required")
    @Size(max = 100, message = "Category name cannot exceed 100 characters")
    private String category;

    @NotNull(message = "Assessment score is required")
    @DecimalMin(value = "0.0", message = "Score must be between 0.0 and 100.0")
    @DecimalMax(value = "100.0", message = "Score must be between 0.0 and 100.0")
    @Digits(integer = 3, fraction = 2, message = "Score must have up to 2 decimal places")
    private BigDecimal score;

    @NotNull(message = "Assessment date is required")
    private LocalDate date;
}
