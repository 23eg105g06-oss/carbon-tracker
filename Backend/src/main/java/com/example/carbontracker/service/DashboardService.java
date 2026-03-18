package com.example.carbontracker.service;

import com.example.carbontracker.dto.DashboardResponse;
import com.example.carbontracker.model.CarbonRecord;
import com.example.carbontracker.model.UserAccount;
import com.example.carbontracker.repository.CarbonRecordRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private static final double DEFAULT_GOAL = 400;

    private final CarbonRecordRepository recordRepository;

    public DashboardService(CarbonRecordRepository recordRepository) {
        this.recordRepository = recordRepository;
    }

    public DashboardResponse getDashboard(UserAccount user) {
        List<CarbonRecord> records = recordRepository.findByUserOrderByRecordedAtDesc(user);
        double totalEmissions = records.stream().mapToDouble(CarbonRecord::getEmissions).sum();

        double remaining = Math.max(0, DEFAULT_GOAL - totalEmissions);
        double progress = DEFAULT_GOAL > 0 ? Math.min(1, totalEmissions / DEFAULT_GOAL) : 0;

        // trend: last 6 months including current
        List<DashboardResponse.TrendItem> trend = buildTrend(records);

        // categories: travel, energy, consumption based on kind
        Map<String, Double> categoryTotals = records.stream()
                .collect(Collectors.groupingBy(record -> mapKindToCategory(record.getKind()),
                        Collectors.summingDouble(CarbonRecord::getEmissions)));

        List<DashboardResponse.CategoryItem> categories = List.of(
                new DashboardResponse.CategoryItem("Travel", categoryTotals.getOrDefault("travel", 0.0)),
                new DashboardResponse.CategoryItem("Energy", categoryTotals.getOrDefault("energy", 0.0)),
                new DashboardResponse.CategoryItem("Consumption", categoryTotals.getOrDefault("consumption", 0.0))
        );

        return new DashboardResponse(totalEmissions, DEFAULT_GOAL, remaining, progress, trend, categories);
    }

    private String mapKindToCategory(String kind) {
        if (kind == null) return "consumption";
        return switch (kind) {
            case "car", "bus", "train", "flight" -> "travel";
            case "electricity", "gas", "water" -> "energy";
            default -> "consumption";
        };
    }

    private List<DashboardResponse.TrendItem> buildTrend(List<CarbonRecord> records) {
        // group by year-month
        var byMonth = records.stream()
                .collect(Collectors.groupingBy(record -> toYearMonth(record.getRecordedAt()),
                        Collectors.summingDouble(CarbonRecord::getEmissions)));

        List<DashboardResponse.TrendItem> trend = new ArrayList<>();
        LocalDate now = LocalDate.now(ZoneOffset.UTC);
        DateTimeFormatter labelFormatter = DateTimeFormatter.ofPattern("MMM yy");

        for (int i = 5; i >= 0; i--) {
            LocalDate month = now.minusMonths(i);
            String key = month.format(DateTimeFormatter.ofPattern("yyyy-MM"));
            double emissions = byMonth.getOrDefault(key, 0d);
            String label = month.format(labelFormatter);
            trend.add(new DashboardResponse.TrendItem(label, emissions, DEFAULT_GOAL));
        }

        return trend;
    }

    private String toYearMonth(Instant instant) {
        return instant.atZone(ZoneOffset.UTC).toLocalDate().format(DateTimeFormatter.ofPattern("yyyy-MM"));
    }
}
