package com.example.carbontracker.service;

import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import com.example.carbontracker.model.CarbonRecord;
import com.example.carbontracker.model.UserAccount;
import com.example.carbontracker.repository.CarbonRecordRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;

@Service
public class ActivityService {

    private final CarbonRecordRepository recordRepository;
    private final EmissionCalculator emissionCalculator;
    private final ObjectMapper objectMapper;

    public ActivityService(CarbonRecordRepository recordRepository,
                           EmissionCalculator emissionCalculator,
                           ObjectMapper objectMapper) {
        this.recordRepository = recordRepository;
        this.emissionCalculator = emissionCalculator;
        this.objectMapper = objectMapper;
    }

    public CarbonRecord addRecord(UserAccount user, String kind, double value, Map<String, Object> details) {
        double emissions = emissionCalculator.calculate(kind, Map.of("value", value, "type", details.getOrDefault("type", ""), "source", details.getOrDefault("source", ""), "days", details.getOrDefault("days", 0), "clothing", details.getOrDefault("clothing", 0), "electronics", details.getOrDefault("electronics", 0)));

        String metadata = null;
        try {
            metadata = objectMapper.writeValueAsString(details);
        } catch (JsonProcessingException e) {
            metadata = "{}";
        }

        CarbonRecord record = new CarbonRecord(user, kind, value, emissions, metadata);
        return recordRepository.save(record);
    }

    public List<CarbonRecord> getRecords(UserAccount user) {
        return recordRepository.findByUserOrderByRecordedAtDesc(user);
    }

    public List<CarbonRecord> getTransitRecordsForLastMonth(UserAccount user) {
        java.time.Instant end = java.time.Instant.now();
        java.time.Instant start = end.minus(30, java.time.temporal.ChronoUnit.DAYS);

        return recordRepository.findByUserAndRecordedAtBetween(user, start, end).stream()
                .filter(record -> {
                    String kind = record.getKind().toLowerCase();
                    return kind.equals("car") || kind.equals("bus") || kind.equals("train") || kind.equals("flight");
                })
                .sorted((a, b) -> b.getRecordedAt().compareTo(a.getRecordedAt()))
                .toList();
    }
}
