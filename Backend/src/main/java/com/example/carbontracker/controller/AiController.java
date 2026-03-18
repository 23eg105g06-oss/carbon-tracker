package com.example.carbontracker.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.carbontracker.dto.AiDto;
import com.example.carbontracker.service.AiAnalyticsService;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    private final AiAnalyticsService aiService;

    public AiController(AiAnalyticsService aiService) {
        this.aiService = aiService;
    }

    @PostMapping("/optimization")
    public ResponseEntity<List<AiDto.Suggestion>> getOptimizationSuggestions(@RequestBody AiDto.OptimizationRequest request) {
        return ResponseEntity.ok(aiService.getOptimizationSuggestions(request));
    }

    @PostMapping("/patterns")
    public ResponseEntity<List<AiDto.PatternResponse>> detectPatterns(@RequestBody AiDto.PatternRequest request) {
        return ResponseEntity.ok(aiService.detectBehaviorPatterns(request));
    }

    @PostMapping("/goals")
    public ResponseEntity<AiDto.GoalResponse> planGoals(@RequestBody AiDto.GoalRequest request) {
        return ResponseEntity.ok(aiService.planGoals(request));
    }

    @GetMapping("/facts")
    public ResponseEntity<List<String>> getFacts() {
        return ResponseEntity.ok(aiService.getSustainabilityFacts());
    }

    @PostMapping("/tip")
    public ResponseEntity<AiDto.ContextTipResponse> contextualTip(@RequestBody AiDto.ContextTipRequest request) {
        return ResponseEntity.ok(aiService.contextualTip(request));
    }

    @PostMapping("/simulate")
    public ResponseEntity<AiDto.SimulatorResponse> simulate(@RequestBody AiDto.SimulatorRequest request) {
        return ResponseEntity.ok(aiService.simulate(request));
    }

    @PostMapping("/score")
    public ResponseEntity<AiDto.ScoreResponse> score(@RequestBody AiDto.ScoreRequest request) {
        return ResponseEntity.ok(aiService.predictScore(request));
    }

    @PostMapping("/reinforce")
    public ResponseEntity<AiDto.ReinforceResponse> reinforce(@RequestBody AiDto.ReinforceRequest request) {
        return ResponseEntity.ok(aiService.reinforce(request));
    }

    @PostMapping("/lesson")
    public ResponseEntity<AiDto.LessonResponse> lesson(@RequestBody AiDto.LessonsRequest request) {
        return ResponseEntity.ok(aiService.microLearning(request));
    }
}
