package com.tradementor.repository;

import com.tradementor.model.AiDrill;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AiDrillRepository extends JpaRepository<AiDrill, Long> {
    Page<AiDrill> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);
    List<AiDrill> findByUserIdAndCompleted(Long userId, Boolean completed);
    List<AiDrill> findByIsTemplateTrue();
    List<AiDrill> findByIsTemplateTrueAndTradeCategory(String tradeCategory);
    List<AiDrill> findByIsTemplateTrueAndDifficulty(String difficulty);
    List<AiDrill> findByIsTemplateTrueAndTradeCategoryAndDifficulty(String tradeCategory, String difficulty);

    @Query("SELECT COUNT(d) FROM AiDrill d WHERE d.user.id = :userId AND d.completed = true")
    long countCompletedByUserId(Long userId);

    @Query("SELECT SUM(d.xpEarned) FROM AiDrill d WHERE d.user.id = :userId AND d.completed = true")
    Long sumXpEarnedByUserId(Long userId);

    @Query("SELECT d FROM AiDrill d WHERE d.user.id = :userId AND d.completed = false ORDER BY d.createdAt DESC")
    List<AiDrill> findPendingByUserId(Long userId, Pageable pageable);
}
