package com.tradementor.repository;

import com.tradementor.model.Project;
import com.tradementor.model.Project.Status;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectRepository extends JpaRepository<Project, Long> {
    Page<Project> findByUserId(Long userId, Pageable pageable);
    List<Project> findByUserIdAndStatus(Long userId, Status status);
    List<Project> findByUserIdAndTradeCategory(Long userId, String tradeCategory);
    long countByUserIdAndStatus(Long userId, Status status);

    @Query("SELECT p FROM Project p WHERE p.user.id = :userId ORDER BY p.createdAt DESC")
    List<Project> findRecentByUserId(Long userId, Pageable pageable);

    @Query("SELECT COUNT(p) FROM Project p WHERE p.user.id = :userId AND p.status = 'COMPLETED'")
    long countCompletedByUserId(Long userId);
}
