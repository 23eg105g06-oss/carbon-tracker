package com.example.carbontracker.dto;

import java.util.List;

public class AiDto {

    public static record OptimizationRequest(
            double travelKm,
            double electricityKwh,
            String foodType,
            double wasteKg
    ) {
    }

    public static record Suggestion(
            String activity,
            String recommendation,
            double expectedReductionKg,
            String difficulty
    ) {
    }

    public static record PatternRequest(
            List<UserActivityRecord> userActivityData
    ) {
    }

    public static record UserActivityRecord(
            String kind,
            double value,
            String subtype,
            String date
    ) {
    }

    public static record PatternResponse(
            String patternDetected,
            String suggestedChange,
            double estimatedReductionKg
    ) {
    }

    public static record GoalRequest(
            List<Double> weeklyEmissions
    ) {
    }

    public static record GoalPlanEntry(
            int week,
            double targetKg,
            String action
    ) {
    }

    public static record GoalResponse(
            List<GoalPlanEntry> plan
    ) {
    }

    public static record ContextTipRequest(
            double distance,
            double electricity
    ) {
    }

    public static record ContextTipResponse(
            String tip
    ) {
    }

    public static record SimulatorRequest(
            double currentEmission,
            List<String> actions
    ) {
    }

    public static record SimulatorResponse(
            double predictedMonthlyReductionKg,
            List<String> notes
    ) {
    }

    public static record ScoreRequest(
            List<Double> pastMonthlyEmissions
    ) {
    }

    public static record ScoreResponse(
            List<String> monthlyPredictedScores
    ) {
    }

    public static record ReinforceRequest(
            double previousWeekEmission,
            double currentWeekEmission
    ) {
    }

    public static record ReinforceResponse(
            String notification,
            boolean positive
    ) {
    }

    public static record LessonsRequest(
            String topic
    ) {
    }

    public static record LessonResponse(
            String topic,
            String fact,
            int durationSeconds
    ) {
    }
}
