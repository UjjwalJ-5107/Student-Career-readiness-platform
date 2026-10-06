package com.student_success.service;

import com.student_success.dto.RollingStatsDto;
import com.student_success.dto.StudentProfileDto;
import com.student_success.entity.AcademicRecord;
import com.student_success.entity.Student;
import com.student_success.exception.ResourceNotFoundException;
import com.student_success.repository.AcademicRecordRepository;
import com.student_success.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class StudentService {

    private final StudentRepository studentRepository;
    private final AcademicRecordRepository academicRecordRepository;

    @Transactional(readOnly = true)
    public StudentProfileDto getProfileByUserId(Long userId) {
        Student student = studentRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found for user ID: " + userId));

        RollingStatsDto rollingStats = calculateRollingStats(student.getId());
        return toDto(student, rollingStats);
    }

    @Transactional(readOnly = true)
    public StudentProfileDto getProfileByStudentId(Long studentId) {
        Student student = getStudentEntity(studentId);
        RollingStatsDto rollingStats = calculateRollingStats(student.getId());
        return toDto(student, rollingStats);
    }

    @Transactional(readOnly = true)
    public Student getStudentEntity(Long studentId) {
        return studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", studentId));
    }

    @Transactional(readOnly = true)
    public Student getStudentEntityByUserId(Long userId) {
        return studentRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found for user ID: " + userId));
    }

    @Transactional
    public StudentProfileDto updateProfileByUserId(Long userId, StudentProfileDto dto) {
        Student student = studentRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found for user ID: " + userId));

        if (dto.getName() != null && !dto.getName().isBlank()) {
            student.setName(dto.getName().trim());
        }
        if (dto.getBranch() != null && !dto.getBranch().isBlank()) {
            student.setBranch(dto.getBranch().trim());
        }
        if (dto.getBatch() != null && !dto.getBatch().isBlank()) {
            student.setBatch(dto.getBatch().trim());
        }
        if (dto.getSemester() != null) {
            student.setSemester(dto.getSemester());
        }

        Student saved = studentRepository.save(student);
        log.info("Updated profile for student ID: {} (user ID: {})", saved.getId(), userId);

        RollingStatsDto rollingStats = calculateRollingStats(saved.getId());
        return toDto(saved, rollingStats);
    }

    @Transactional(readOnly = true)
    public RollingStatsDto calculateRollingStats(Long studentId) {
        List<AcademicRecord> records = academicRecordRepository.findByStudentIdOrderBySemesterAsc(studentId);
        if (records.isEmpty()) {
            return RollingStatsDto.builder()
                    .cumulativeCgpa(BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP))
                    .averageAttendance(BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP))
                    .totalCredits(0)
                    .totalSemestersCompleted(0)
                    .build();
        }

        BigDecimal totalWeightedPoints = BigDecimal.ZERO;
        int totalCredits = 0;
        BigDecimal totalCgpaSum = BigDecimal.ZERO;
        BigDecimal totalAttendanceSum = BigDecimal.ZERO;

        for (AcademicRecord record : records) {
            int credits = record.getCredits() != null ? record.getCredits() : 0;
            BigDecimal cgpa = record.getCgpa() != null ? record.getCgpa() : BigDecimal.ZERO;
            BigDecimal attendance = record.getAttendance() != null ? record.getAttendance() : BigDecimal.ZERO;

            totalWeightedPoints = totalWeightedPoints.add(cgpa.multiply(BigDecimal.valueOf(credits)));
            totalCredits += credits;
            totalCgpaSum = totalCgpaSum.add(cgpa);
            totalAttendanceSum = totalAttendanceSum.add(attendance);
        }

        BigDecimal cumulativeCgpa;
        if (totalCredits > 0) {
            cumulativeCgpa = totalWeightedPoints.divide(BigDecimal.valueOf(totalCredits), 2, RoundingMode.HALF_UP);
        } else {
            cumulativeCgpa = totalCgpaSum.divide(BigDecimal.valueOf(records.size()), 2, RoundingMode.HALF_UP);
        }

        BigDecimal averageAttendance = totalAttendanceSum.divide(BigDecimal.valueOf(records.size()), 2, RoundingMode.HALF_UP);

        return RollingStatsDto.builder()
                .cumulativeCgpa(cumulativeCgpa)
                .averageAttendance(averageAttendance)
                .totalCredits(totalCredits)
                .totalSemestersCompleted(records.size())
                .build();
    }

    private StudentProfileDto toDto(Student student, RollingStatsDto rollingStats) {
        return StudentProfileDto.builder()
                .id(student.getId())
                .userId(student.getUser() != null ? student.getUser().getId() : null)
                .email(student.getUser() != null ? student.getUser().getEmail() : null)
                .name(student.getName())
                .branch(student.getBranch())
                .batch(student.getBatch())
                .semester(student.getSemester())
                .rollingStats(rollingStats)
                .build();
    }
}
