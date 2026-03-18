package com.example.carbontracker.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.stereotype.Service;

import com.example.carbontracker.model.Activity;
import com.example.carbontracker.repository.ActivityRepository;
import com.example.carbontracker.util.CarbonCalculator;

@Service
public class CarbonService {

    private final ActivityRepository repo;

    public CarbonService(ActivityRepository repo) {
        this.repo = repo;
    }

    public double addActivity(String type, double value) {

        double emission = CarbonCalculator.calculate(type, value);

        Activity activity = new Activity(type, value, "kgCO2", LocalDate.now());

        repo.save(activity);

        return emission;
    }

    public List<Activity> getAllActivities() {

        return repo.findAll();
    }
} 
