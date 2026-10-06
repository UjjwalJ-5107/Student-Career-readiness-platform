package com.student_success.service;

import com.student_success.dto.AcademicRecordRequest;
import com.student_success.dto.AcademicRecordResponse;
import com.student_success.dto.RollingStatsDto;
import com.student_success.entity.AcademicRecord;
import com.student_success.entity.Role;
import com.student_success.entity.Student;
import com.student_success.repository.AcademicRecordRepository;
import com.student_success.security.CustomUserPrincipal;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class AcademicService {

    private final AcademicRecordRepository academicRecordRepository;
    private final StudentService studentService;

    @Transactional
    public AcademicRecordResponse saveAcademicRecord(CustomUserPrincipal principal, AcademicRecordRequest request) {
        Long targetStudentId = resolveAndValidateStudentId(principal, request.getStudentId());
        Student student = studentService.getStudentEntity(targetStudentId);

        AcademicRecord record = academicRecordRepository
                .findByStudentIdAndSemester(targetStudentId, request.getSemester())
                .orElseGet(() -> AcademicRecord.builder()
                        .student(student)
                        .semester(request.getSemester())
                        .build());

        record.setCgpa(request.getCgpa());
        record.setCredits(request.getCredits());
        record.setAttendance(request.getAttendance());

        AcademicRecord saved = academicRecordRepository.save(record);
        log.info("Saved academic record ID: {} for student ID: {}, semester: {}",
                saved.getId(), targetStudentId, saved.getSemester());

        RollingStatsDto rollingStats = studentService.calculateRollingStats(targetStudentId);

        return toResponse(saved, rollingStats);
    }

    @Transactional(readOnly = true)
    public List<AcademicRecordResponse> getAcademicRecords(CustomUserPrincipal principal, Long studentId) {
        Long targetStudentId = resolveAndValidateStudentId(principal, studentId);
        RollingStatsDto rollingStats = studentService.calculateRollingStats(targetStudentId);

        List<AcademicRecord> records = academicRecordRepository.findByStudentIdOrderBySemesterAsc(targetStudentId);
        return records.stream()
                .map(r -> toResponse(r, rollingStats))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public RollingStatsDto getRollingStats(CustomUserPrincipal principal, Long studentId) {
        Long targetStudentId = resolveAndValidateStudentId(principal, studentId);
        return studentService.calculateRollingStats(targetStudentId);
    }

    private Long resolveAndValidateStudentId(CustomUserPrincipal principal, Long requestedStudentId) {
        if (principal.getRole() == Role.ADMIN) {
            if (requestedStudentId == null) {
                throw new IllegalArgumentException("Student ID is required for administrative operations");
            }
            return requestedStudentId;
        }

        // For student role, resolve their own student ID
        Long principalStudentId = principal.getStudentId();
        if (principalStudentId == null) {
            Student student = studentService.getStudentEntityByUserId(principal.getUserId());
            principalStudentId = student.getId();
        }

        if (requestedStudentId != null && !Objects.equals(requestedStudentId, principalStudentId)) {
            throw new AccessDeniedException("Access denied: You can only access or modify your own academic records");
        }

        return principalStudentId;
    }

    private AcademicRecordResponse toResponse(AcademicRecord record, RollingStatsDto rollingStats) {
        return AcademicRecordResponse.builder()
                .id(record.getId())
                .studentId(record.getStudent() != null ? record.getStudent().getId() : null)
                .semester(record.getSemester())
                .cgpa(record.getCgpa())
                .credits(record.getCredits())
                .attendance(record.getAttendance())
                .rollingStats(rollingStats)
                .build();
    }
}
