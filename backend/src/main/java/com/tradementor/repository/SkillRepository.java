package com.tradementor.repository;

import com.tradementor.model.Skill;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SkillRepository extends JpaRepository<Skill, Long> {
    List<Skill> findByUserId(Long userId);
    Optional<Skill> findByUserIdAndSkillName(Long userId, String skillName);

    @Query("SELECT SUM(s.xp) FROM Skill s WHERE s.user.id = :userId")
    Long sumXpByUserId(Long userId);

    @Query("SELECT AVG(s.score) FROM Skill s WHERE s.user.id = :userId")
    Double avgScoreByUserId(Long userId);
}
