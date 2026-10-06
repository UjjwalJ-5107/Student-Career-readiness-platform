package com.student_success.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AcademicRecordRequest {

    private Long studentId;

    @NotNull(message = "Semester is required")
    @Min(value = 1, message = "Semester must be between 1 and 12")
    @Max(value = 12, message = "Semester must be between 1 and 12")
    private Integer semester;

    @NotNull(message = "CGPA is required")
    @DecimalMin(value = "0.0", message = "CGPA must be between 0.0 and 10.0")
    @DecimalMax(value = "10.0", message = "CGPA must be between 0.0 and 10.0")
    @Digits(integer = 2, fraction = 2, message = "CGPA must have up to 2 decimal places")
    private BigDecimal cgpa;

    @NotNull(message = "Credits are required")
    @Min(value = 0, message = "Credits cannot be negative")
    private Integer credits;

    @NotNull(message = "Attendance percentage is required")
    @DecimalMin(value = "0.0", message = "Attendance must be between 0.0% and 100.0%")
    @DecimalMax(value = "100.0", message = "Attendance must be between 0.0% and 100.0%")
    @Digits(integer = 3, fraction = 2, message = "Attendance must have up to 2 decimal places")
    private BigDecimal attendance;
}
