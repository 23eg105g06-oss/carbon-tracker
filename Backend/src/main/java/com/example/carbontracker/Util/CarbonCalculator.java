package com.example.carbontracker.util;

import java.util.HashMap;
import java.util.Map;

public class CarbonCalculator {

    private static final Map<String, Double> EMISSION_FACTORS = new HashMap<>();

    static {

        EMISSION_FACTORS.put("car", 0.21);
        EMISSION_FACTORS.put("bus", 0.10);
        EMISSION_FACTORS.put("bike", 0.05);
        EMISSION_FACTORS.put("train", 0.04);
        EMISSION_FACTORS.put("electricity", 0.85);
        EMISSION_FACTORS.put("meat", 27.0);
        EMISSION_FACTORS.put("vegetables", 2.0);
    }

    public static double calculate(String type, double value) {

        double factor = EMISSION_FACTORS.getOrDefault(type, 0.0);

        return value * factor;

    }
}