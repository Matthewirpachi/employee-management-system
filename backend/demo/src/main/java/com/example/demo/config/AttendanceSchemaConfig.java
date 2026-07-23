package com.example.demo.config;

import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;

@Configuration
public class AttendanceSchemaConfig {

    @Bean
    ApplicationRunner normalizeAttendanceStatusColumn(JdbcTemplate jdbcTemplate) {
        return args -> jdbcTemplate.execute(
                "ALTER TABLE attendance MODIFY COLUMN status VARCHAR(20)"
        );
    }
}
