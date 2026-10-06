package com.student_success.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

import java.math.BigDecimal;

/**
 * Entity representing longitudinal semester-level academic performance and attendance.
 */
@Entity
@Table(
    name = "academic_records",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uq_academic_records_student_semester",
            columnNames = {"student_id", "semester"}
        )
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@ToString(exclude = "student")
public class AcademicRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull(message = "Student reference is required")
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @NotNull(message = "Semester is required")
    @Min(value = 1, message = "Semester must be at least 1")
    @Max(value = 12, message = "Semester must not exceed 12")
    @Column(name = "semester", nullable = false)
    private Integer semester;

    @NotNull(message = "CGPA is required")
    @DecimalMin(value = "0.00", message = "CGPA cannot be negative")
    @DecimalMax(value = "10.00", message = "CGPA cannot exceed 10.00")
    @Digits(integer = 2, fraction = 2, message = "CGPA must have up to 2 decimal places")
    @Column(name = "cgpa", precision = 4, scale = 2, nullable = false)
    private BigDecimal cgpa;

    @NotNull(message = "Credits are required")
    @Min(value = 0, message = "Credits cannot be negative")
    @Column(name = "credits", nullable = false)
    @Builder.Default
    private Integer credits = 0;

    @NotNull(message = "Attendance percentage is required")
    @DecimalMin(value = "0.00", message = "Attendance cannot be negative")
    @DecimalMax(value = "100.00", message = "Attendance cannot exceed 100.00%")
    @Digits(integer = 3, fraction = 2, message = "Attendance must have up to 2 decimal places")
    @Column(name = "attendance", precision = 5, scale = 2, nullable = false)
    private BigDecimal attendance;
}
