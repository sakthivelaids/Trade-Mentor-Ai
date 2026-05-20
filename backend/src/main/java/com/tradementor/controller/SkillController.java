package com.tradementor.controller;

import com.tradementor.dto.SkillDto;
import com.tradementor.model.User;
import com.tradementor.repository.SkillRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/skills")
@RequiredArgsConstructor
public class SkillController {

    private final SkillRepository skillRepository;

    @GetMapping
    public ResponseEntity<List<SkillDto>> getSkills(@AuthenticationPrincipal User user) {
        List<SkillDto> skills = skillRepository.findByUserId(user.getId()).stream()
            .map(s -> SkillDto.builder()
                .id(s.getId())
                .skillName(s.getSkillName())
                .displayName(toTitleCase(s.getSkillName()))
                .score(s.getScore())
                .xp(s.getXp())
                .level(s.getLevel())
                .progressPercentage(s.getProgressPercentage())
                .lastUpdated(s.getLastUpdated())
                .build())
            .toList();
        return ResponseEntity.ok(skills);
    }

    private String toTitleCase(String name) {
        if (name == null || name.isEmpty()) return "";
        String[] words = name.replace("_", " ").toLowerCase().split(" ");
        StringBuilder sb = new StringBuilder();
        for (String word : words) {
            if (!word.isEmpty()) {
                if (sb.length() > 0) sb.append(" ");
                sb.append(Character.toUpperCase(word.charAt(0))).append(word.substring(1));
            }
        }
        return sb.toString();
    }
}
