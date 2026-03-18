package com.example.carbontracker.controller;

import com.example.carbontracker.dto.DashboardResponse;
import com.example.carbontracker.model.UserAccount;
import com.example.carbontracker.service.DashboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping
    public ResponseEntity<DashboardResponse> getDashboard(@RequestAttribute("authenticatedUser") UserAccount user) {
        return ResponseEntity.ok(dashboardService.getDashboard(user));
    }
}
