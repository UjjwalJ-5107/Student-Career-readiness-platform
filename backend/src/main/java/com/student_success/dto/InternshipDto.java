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
public class InternshipDto {
    private Long id;
    private Long studentId;

    @NotBlank(message = "Company type is required")
    @Size(max = 100, message = "Company type cannot exceed 100 characters")
    private String companyType;

    @NotNull(message = "Duration in weeks is required")
    @Min(value = 0, message = "Duration cannot be negative")
    private Integer duration;

    @NotBlank(message = "Domain is required")
    @Size(max = 100, message = "Domain cannot exceed 100 characters")
    private String domain;
}
