package com.example.carbontracker.dto;

import java.util.List;

public record DashboardResponse(
        double totalEmissions,
        double goal,
        double remaining,
        double progress,
        List<TrendItem> trend,
        List<CategoryItem> categories
) {
    public record TrendItem(String month, double emissions, double goal) {}
    public record CategoryItem(String name, double value) {}
}
