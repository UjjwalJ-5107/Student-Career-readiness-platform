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
public class AtRiskStudentDto {
    private Long studentId;
    private String name;
    private String email;
    private String branch;
    private Integer semester;
    private BigDecimal currentCgpa;
    private BigDecimal attendancePct;
    private BigDecimal placementReadiness;
    private String riskSeverity; // HIGH, MEDIUM, MODERATE
    private List<String> riskFactors; // e.g. "Attendance below 75%", "Declining CGPA trend"
}
