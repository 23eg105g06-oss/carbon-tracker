package com.example.carbontracker.controller;

import com.example.carbontracker.dto.ActivityRequest;
import com.example.carbontracker.model.CarbonRecord;
import com.example.carbontracker.model.UserAccount;
import com.example.carbontracker.service.ActivityService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.List;

@RestController
@RequestMapping("/api/carbon")
@CrossOrigin
public class CarbonController {

    private final ActivityService activityService;

    public CarbonController(ActivityService activityService) {
        this.activityService = activityService;
    }

    @PostMapping("/activity")
    public double addActivity(@RequestAttribute(value = "authenticatedUser", required = false) UserAccount user,
                              @RequestBody ActivityRequest request) {
        if (user == null) {
            throw new IllegalStateException("Authenticated user required");
        }

        CarbonRecord record = activityService.addRecord(user,
                request.getKind() != null ? request.getKind() : "car",
                request.getValue(),
                request.getDetails() == null ? Map.of() : request.getDetails());

        return record.getEmissions();
    }

    @GetMapping("/activities")
    public List<CarbonRecord> getActivities(@RequestAttribute("authenticatedUser") UserAccount user) {
        return activityService.getRecords(user);
    }
} 
