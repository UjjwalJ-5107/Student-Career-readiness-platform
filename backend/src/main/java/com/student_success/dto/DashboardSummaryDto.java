package com.student_success.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardSummaryDto {
    private StudentProfileDto profile;
    private Integer studentSuccessScore;
    private Integer successScoreMax;
    private String academicTrend;
    private String academicTrendSymbol;
    private BigDecimal predictedCgpa;
    private String cgpaModelVersion;
    private String cgpaConfidenceNote;
    private Integer placementReadinessPct;
    private String placementCategory;
    private String placementModelVersion;
    private String topStrength;
    private String topGap;
    private List<RecommendationResponseDto> recommendations;
    private Integer completedRecommendationsCount;
    private Integer totalRecommendationsCount;
    private Boolean isLiveML;
}
