package com.tradementor.controller;

import com.tradementor.dto.FieldLogDto;
import com.tradementor.model.User;
import com.tradementor.service.FieldLogService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/field-logs")
@RequiredArgsConstructor
public class FieldLogController {

    private final FieldLogService fieldLogService;

    @GetMapping
    public ResponseEntity<Page<FieldLogDto>> getLogs(
            @AuthenticationPrincipal User user,
            @PageableDefault(size = 10) Pageable pageable) {
        return ResponseEntity.ok(fieldLogService.getUserLogs(user, pageable));
    }

    @PostMapping
    public ResponseEntity<FieldLogDto> createLog(
            @Valid @RequestBody FieldLogDto dto, @AuthenticationPrincipal User user) {
        return ResponseEntity.status(HttpStatus.CREATED).body(fieldLogService.createLog(dto, user));
    }

    @PutMapping("/{id}")
    public ResponseEntity<FieldLogDto> updateLog(
            @PathVariable Long id, @RequestBody FieldLogDto dto, @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(fieldLogService.updateLog(id, dto, user));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteLog(@PathVariable Long id, @AuthenticationPrincipal User user) {
        fieldLogService.deleteLog(id, user);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/ai-feedback")
    public ResponseEntity<Map<String, String>> getAiFeedback(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(Map.of("feedback", fieldLogService.getAiFeedback(user)));
    }
}
