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
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

import java.math.BigDecimal;

/**
 * Entity representing course-level marks and letter grades.
 */
@Entity
@Table(name = "subject_results")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@ToString(exclude = "student")
public class SubjectResult {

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

    @NotBlank(message = "Subject name is required")
    @Size(max = 150)
    @Column(name = "subject", length = 150, nullable = false)
    private String subject;

    @NotNull(message = "Marks are required")
    @DecimalMin(value = "0.00", message = "Marks cannot be negative")
    @DecimalMax(value = "100.00", message = "Marks cannot exceed 100.00")
    @Digits(integer = 3, fraction = 2)
    @Column(name = "marks", precision = 5, scale = 2, nullable = false)
    private BigDecimal marks;

    @NotBlank(message = "Grade is required")
    @Size(max = 10)
    @Column(name = "grade", length = 10, nullable = false)
    private String grade;
}
