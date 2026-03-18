package com.example.carbontracker.service;

import java.util.Map;
import java.util.OptionalDouble;

import org.springframework.stereotype.Component;

import com.example.carbontracker.model.EmissionFactor;
import com.example.carbontracker.repository.EmissionFactorRepository;

@Component
public class EmissionCalculator {

    private final EmissionFactorRepository factorRepository;
    private final ExternalEmissionService externalEmissionService;

    public EmissionCalculator(EmissionFactorRepository factorRepository,
                              ExternalEmissionService externalEmissionService) {
        this.factorRepository = factorRepository;
        this.externalEmissionService = externalEmissionService;
    }

    public double calculate(String kind, Map<String, Object> details) {
        switch (kind) {
            case "car":
                return calculateCar(details);
            case "bus":
                return calculateBus(details);
            case "train":
                return calculateTrain(details);
            case "flight":
                return calculateFlight(details);
            case "electricity":
                return calculateElectricity(details);
            case "gas":
                return calculateGas(details);
            case "water":
                return calculateWater(details);
            case "diet":
                return calculateDiet(details);
            case "shopping":
                return calculateShopping(details);
            default:
                return 0d;
        }
    }

    private double calculateCar(Map<String, Object> details) {
        double km = toDouble(details.get("value"));
        String type = toString(details.get("type"), "petrol");
        double factor = getFactor("car", type, 0.192);
        return km * factor;
    }

    private double calculateBus(Map<String, Object> details) {
        double km = toDouble(details.get("value"));
        double factor = getFactor("transport", "bus", 0.05);
        return km * factor;
    }

    private double calculateTrain(Map<String, Object> details) {
        double km = toDouble(details.get("value"));
        double factor = getFactor("transport", "train", 0.04);
        return km * factor;
    }

    private double calculateFlight(Map<String, Object> details) {
        double km = toDouble(details.get("value"));
        String type = toString(details.get("type"), "short");
        double factor = getFactor("flight", type, 0.16);
        return km * factor;
    }

    private double calculateElectricity(Map<String, Object> details) {
        double kwh = toDouble(details.get("value"));
        String source = toString(details.get("source"), "grid");
        double factor = getFactor("electricity", source, 0.475);
        return kwh * factor;
    }

    private double calculateGas(Map<String, Object> details) {
        double amount = toDouble(details.get("value"));
        double factor = getFactor("gas", "default", 2.05);
        return amount * factor;
    }

    private double calculateWater(Map<String, Object> details) {
        double liters = toDouble(details.get("value"));
        double factor = getFactor("water", "default", 0.0003);
        return liters * factor;
    }

    private double calculateDiet(Map<String, Object> details) {
        String diet = toString(details.get("type"), "average");
        double days = toDouble(details.get("days"));
        double factor = getFactor("diet", diet, 5.0);
        return Math.max(0, days) * factor;
    }

    private double calculateShopping(Map<String, Object> details) {
        double clothing = toDouble(details.get("clothing"));
        double electronics = toDouble(details.get("electronics"));
        double clothingFactor = getFactor("shopping", "clothing", 30);
        double electronicsFactor = getFactor("shopping", "electronics", 150);
        return Math.max(0, clothing) * clothingFactor + Math.max(0, electronics) * electronicsFactor;
    }

    private double getFactor(String category, String subtype, double defaultValue) {
        OptionalDouble externalFactor = externalEmissionService.getExternalFactor(category, subtype);
        if (externalFactor.isPresent()) {
            return externalFactor.getAsDouble();
        }

        return factorRepository
                .findByCategoryAndSubType(category, subtype)
                .map(EmissionFactor::getValue)
                .orElse(defaultValue);
    }

    private static double toDouble(Object value) {
        if (value == null) return 0d;
        if (value instanceof Number) {
            return ((Number) value).doubleValue();
        }
        try {
            return Double.parseDouble(value.toString());
        } catch (Exception e) {
            return 0d;
        }
    }

    private static String toString(Object value, String defaultValue) {
        if (value == null) return defaultValue;
        return value.toString();
    }
}
