package com.student_success.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * Feature payload sent from the Java application to the ML prediction microservice.
 * Adheres strictly to Section 28 of the project blueprint.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PredictionRequestDto {

    @NotNull(message = "Previous CGPA is required")
    @DecimalMin(value = "0.0", message = "CGPA cannot be negative")
    @DecimalMax(value = "10.0", message = "CGPA cannot exceed 10.0")
    private BigDecimal previousCgpa;

    @NotNull(message = "Attendance percentage is required")
    @DecimalMin(value = "0.0", message = "Attendance cannot be negative")
    @DecimalMax(value = "100.0", message = "Attendance cannot exceed 100.0")
    private BigDecimal attendancePct;

    @NotNull(message = "Internal average mark is required")
    @DecimalMin(value = "0.0", message = "Internal average cannot be negative")
    @DecimalMax(value = "100.0", message = "Internal average cannot exceed 100.0")
    private BigDecimal internalAvg;

    @NotNull(message = "DSA assessment score is required")
    @DecimalMin(value = "0.0", message = "DSA score cannot be negative")
    @DecimalMax(value = "100.0", message = "DSA score cannot exceed 100.0")
    private BigDecimal dsaScore;

    @NotNull(message = "DBMS assessment score is required")
    @DecimalMin(value = "0.0", message = "DBMS score cannot be negative")
    @DecimalMax(value = "100.0", message = "DBMS score cannot exceed 100.0")
    private BigDecimal dbmsScore;

    @NotNull(message = "Projects count is required")
    @Min(value = 0, message = "Projects count cannot be negative")
    private Integer projectsCount;

    @NotNull(message = "Internship duration is required")
    @Min(value = 0, message = "Internship duration cannot be negative")
    private Integer internshipMonths;
}
