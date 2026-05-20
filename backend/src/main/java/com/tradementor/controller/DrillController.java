package com.tradementor.controller;

import com.tradementor.dto.DrillDto;
import com.tradementor.model.User;
import com.tradementor.service.DrillService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/drills")
@RequiredArgsConstructor
public class DrillController {

    private final DrillService drillService;

    @GetMapping
    public ResponseEntity<Page<DrillDto>> getDrills(
            @AuthenticationPrincipal User user,
            @PageableDefault(size = 10) Pageable pageable) {
        return ResponseEntity.ok(drillService.getUserDrills(user, pageable));
    }

    @GetMapping("/new")
    public ResponseEntity<DrillDto> getNewDrill(
            @AuthenticationPrincipal User user,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String difficulty) {
        return ResponseEntity.ok(drillService.getNewDrill(user, category, difficulty));
    }

    @PostMapping("/{id}/complete")
    public ResponseEntity<DrillDto> completeDrill(
            @PathVariable Long id,
            @RequestBody Map<String, Integer> body,
            @AuthenticationPrincipal User user) {
        Integer answer = body.get("selectedAnswer");
        Integer timeTaken = body.getOrDefault("timeTaken", 120);
        return ResponseEntity.ok(drillService.completeDrill(id, answer, timeTaken, user));
    }
}
