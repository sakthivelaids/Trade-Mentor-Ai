package com.tradementor.controller;

import com.tradementor.dto.LeaderboardEntryDto;
import com.tradementor.model.User;
import com.tradementor.repository.LeaderboardRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/leaderboard")
@RequiredArgsConstructor
public class LeaderboardController {

    private final LeaderboardRepository leaderboardRepository;

    @GetMapping
    public ResponseEntity<List<LeaderboardEntryDto>> getLeaderboard(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        List<LeaderboardEntryDto> entries = leaderboardRepository
            .findAllByOrderByTotalXpDesc(PageRequest.of(page, Math.min(size, 50)))
            .stream()
            .map(l -> LeaderboardEntryDto.builder()
                .userId(l.getUser().getId())
                .firstName(l.getUser().getFirstName())
                .lastName(l.getUser().getLastName())
                .tradeCategory(l.getUser().getTradeCategory())
                .totalXp(l.getTotalXp())
                .rank(l.getRank())
                .drillsCompleted(l.getDrillsCompleted())
                .projectsCompleted(l.getProjectsCompleted())
                .certificationsEarned(l.getCertificationsEarned())
                .profileImageUrl(l.getUser().getProfileImageUrl())
                .build())
            .toList();
        return ResponseEntity.ok(entries);
    }
}
