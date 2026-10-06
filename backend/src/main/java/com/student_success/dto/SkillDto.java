package com.student_success.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SkillDto {
    private Long id;
    private Long studentId;

    @NotBlank(message = "Skill name is required")
    @Size(max = 100, message = "Skill name cannot exceed 100 characters")
    private String skillName;

    @NotBlank(message = "Competency level is required")
    @Size(max = 50, message = "Level cannot exceed 50 characters")
    private String level;

    @NotNull(message = "Evidence count is required")
    @Min(value = 0, message = "Evidence count cannot be negative")
    private Integer evidenceCount;
}
