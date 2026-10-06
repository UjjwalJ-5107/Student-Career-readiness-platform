package com.student_success.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * Prediction contract returned by the ML microservice.
 * Adheres strictly to Section 28 of the project blueprint.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class PredictionResponseDto {
    private BigDecimal prediction;
    private String modelVersion;
    private String confidenceNote;

    @JsonProperty("isFallback")
    @Builder.Default
    private Boolean isFallback = false;

    private BigDecimal placementProbability;
    private String readinessCategory;

    private java.util.Map<String, BigDecimal> featureAttributions;
    private String topPositiveDriver;
    private String topNegativeDriver;
}

