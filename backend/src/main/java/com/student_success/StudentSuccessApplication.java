package com.student_success;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@SpringBootApplication
@EnableJpaAuditing
public class StudentSuccessApplication {

    public static void main(String[] args) {
        SpringApplication.run(StudentSuccessApplication.class, args);
    }
}
