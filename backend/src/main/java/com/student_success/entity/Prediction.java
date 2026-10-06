package com.student_success.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Entity representing an ML prediction output snapshot (academic or placement readiness).
 * Preserves historical predictions and model version lineage to prevent drift.
 */
@Entity
@Table(name = "predictions")
@EntityListeners(AuditingEntityListener.class)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@ToString(exclude = "student")
public class Prediction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull(message = "Student reference is required")
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @NotNull(message = "Prediction type is required")
    @Enumerated(EnumType.STRING)
    @Column(name = "prediction_type", length = 50, nullable = false)
    private PredictionType predictionType;

    @NotNull(message = "Prediction value is required")
    @DecimalMin(value = "0.00", message = "Prediction value cannot be negative")
    @Digits(integer = 4, fraction = 2, message = "Prediction value must have up to 2 decimal places")
    @Column(name = "value", precision = 6, scale = 2, nullable = false)
    private BigDecimal value;

    @NotBlank(message = "Model version is required")
    @Size(max = 100)
    @Column(name = "model_version", length = 100, nullable = false)
    private String modelVersion;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
}
