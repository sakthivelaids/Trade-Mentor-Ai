package com.tradementor.repository;

import com.tradementor.model.XpHistory;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface XpHistoryRepository extends JpaRepository<XpHistory, Long> {
    List<XpHistory> findByUserIdOrderByTimestampDesc(Long userId, Pageable pageable);

    @Query("SELECT SUM(x.xpGained) FROM XpHistory x WHERE x.user.id = :userId")
    Long sumXpByUserId(Long userId);
}
