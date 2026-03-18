package com.example.carbontracker.controller;

import com.example.carbontracker.dto.ActivityRequest;
import com.example.carbontracker.model.CarbonRecord;
import com.example.carbontracker.model.UserAccount;
import com.example.carbontracker.service.ActivityService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/activity")
public class ActivityController {

    private final ActivityService activityService;

    public ActivityController(ActivityService activityService) {
        this.activityService = activityService;
    }

    @PostMapping
    public ResponseEntity<CarbonRecord> addActivity(@RequestAttribute("authenticatedUser") UserAccount user,
                                                    @Valid @RequestBody ActivityRequest request) {
        CarbonRecord record = activityService.addRecord(user, request.kind(), request.value(), request.details() == null ? java.util.Map.of() : request.details());
        return ResponseEntity.ok(record);
    }

    @GetMapping
    public ResponseEntity<List<CarbonRecord>> getActivities(@RequestAttribute("authenticatedUser") UserAccount user) {
        return ResponseEntity.ok(activityService.getRecords(user));
    }

    @GetMapping("/transit/monthly")
    public ResponseEntity<List<CarbonRecord>> getMonthlyTransit(@RequestAttribute("authenticatedUser") UserAccount user) {
        return ResponseEntity.ok(activityService.getTransitRecordsForLastMonth(user));
    }
}
