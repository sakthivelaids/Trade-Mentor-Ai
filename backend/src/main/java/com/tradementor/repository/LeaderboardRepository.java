package com.tradementor.repository;

import com.tradementor.model.Leaderboard;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Repository
public interface LeaderboardRepository extends JpaRepository<Leaderboard, Long> {
    Optional<Leaderboard> findByUserId(Long userId);
    Page<Leaderboard> findAllByOrderByTotalXpDesc(Pageable pageable);

    @Modifying
    @Transactional
    @Query(value = """
        UPDATE leaderboard l
        SET rank = sub.new_rank
        FROM (
            SELECT id, ROW_NUMBER() OVER (ORDER BY total_xp DESC) AS new_rank
            FROM leaderboard
        ) sub
        WHERE l.id = sub.id
        """, nativeQuery = true)
    void recalculateRanks();
}
