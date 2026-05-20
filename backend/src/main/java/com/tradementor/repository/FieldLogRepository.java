package com.tradementor.repository;

import com.tradementor.model.FieldLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface FieldLogRepository extends JpaRepository<FieldLog, Long> {
    Page<FieldLog> findByUserIdOrderByWorkDateDesc(Long userId, Pageable pageable);
    List<FieldLog> findByUserIdAndWorkDateBetween(Long userId, LocalDate start, LocalDate end);

    @Query("SELECT SUM(fl.hoursWorked) FROM FieldLog fl WHERE fl.user.id = :userId")
    Double sumHoursWorkedByUserId(Long userId);

    @Query("SELECT fl FROM FieldLog fl WHERE fl.user.id = :userId ORDER BY fl.createdAt DESC")
    List<FieldLog> findRecentByUserId(Long userId, Pageable pageable);

    long countByUserId(Long userId);
}
