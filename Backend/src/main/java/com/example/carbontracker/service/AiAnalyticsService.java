package com.example.carbontracker.service;

import com.example.carbontracker.dto.AiDto;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class AiAnalyticsService {

    public List<AiDto.Suggestion> getOptimizationSuggestions(AiDto.OptimizationRequest request) {
        List<AiDto.Suggestion> suggestions = new ArrayList<>();

        // Travel patterns
        if (request.travelKm() > 80) {
            suggestions.add(new AiDto.Suggestion(
                    "Driving daily",
                    "Use bus twice a week and combine errands to reduce repeated trips.",
                    12.5,
                    "Moderate"
            ));
        } else if (request.travelKm() > 40) {
            suggestions.add(new AiDto.Suggestion(
                    "Driving daily",
                    "Use public transit for 1–2 trips on weekdays.",
                    6.0,
                    "Easy"
            ));
        }

        // Electricity usage
        if (request.electricityKwh() > 40) {
            suggestions.add(new AiDto.Suggestion(
                    "High electricity usage",
                    "Reduce AC usage by 1 hour/day and switch to LED bulbs.",
                    8.2,
                    "Moderate"
            ));
        } else if (request.electricityKwh() > 20) {
            suggestions.add(new AiDto.Suggestion(
                    "Elevated electricity usage",
                    "Set thermostat back 2°C and run appliances during off-peak loads.",
                    4.1,
                    "Easy"
            ));
        }

        // Food consumption
        String foodType = request.foodType() == null ? "average" : request.foodType().toLowerCase();
        if (foodType.contains("meat") || foodType.contains("high-protein") || foodType.contains("non-veg")) {
            suggestions.add(new AiDto.Suggestion(
                    "High meat consumption",
                    "Replace 2 meals with plant-based options each week.",
                    7.0,
                    "Moderate"
            ));
        } else {
            suggestions.add(new AiDto.Suggestion(
                    "Balanced diet",
                    "Keep current plant-focused meals and add one no-meat day.",
                    2.0,
                    "Easy"
            ));
        }

        // Waste generation
        if (request.wasteKg() > 12) {
            suggestions.add(new AiDto.Suggestion(
                    "High waste generation",
                    "Increase composting and reduce single-use packaging.",
                    3.5,
                    "Moderate"
            ));
        } else {
            suggestions.add(new AiDto.Suggestion(
                    "Waste management",
                    "Keep reusable packaging and implement recycling station at home.",
                    1.2,
                    "Easy"
            ));
        }

        return suggestions;
    }

    public List<AiDto.PatternResponse> detectBehaviorPatterns(AiDto.PatternRequest request) {
        List<AiDto.PatternResponse> insights = new ArrayList<>();
        long shortCarTrips = request.userActivityData().stream()
                .filter(a -> "car".equalsIgnoreCase(a.kind()) && a.value() <= 7)
                .count();

        long flights = request.userActivityData().stream()
                .filter(a -> "flight".equalsIgnoreCase(a.kind()))
                .count();

        double weekendElectricTotal = request.userActivityData().stream()
                .filter(a -> "electricity".equalsIgnoreCase(a.kind()) && a.date() != null && isWeekend(a.date()))
                .mapToDouble(AiDto.UserActivityRecord::value)
                .sum();

        double totalElectric = request.userActivityData().stream()
                .filter(a -> "electricity".equalsIgnoreCase(a.kind()))
                .mapToDouble(AiDto.UserActivityRecord::value)
                .sum();

        if (shortCarTrips >= 3) {
            insights.add(new AiDto.PatternResponse("Frequent short car trips", "Suggest walking or cycling for short journeys.", 5.0));
        }

        if (flights >= 2) {
            insights.add(new AiDto.PatternResponse("Frequent flights", "Suggest combining trips and using offset programs.", 9.0));
        }

        if (totalElectric > 0 && weekendElectricTotal / totalElectric > 0.35) {
            insights.add(new AiDto.PatternResponse("High weekend electricity usage", "Use smart scheduling and appliances on weekdays.", 4.5));
        }

        if (insights.isEmpty()) {
            insights.add(new AiDto.PatternResponse("No major unsustainable pattern", "Maintain current behavior and keep tracking.", 0.0));
        }

        return insights;
    }

    private boolean isWeekend(String isoDate) {
        try {
            java.time.LocalDate d = java.time.LocalDate.parse(isoDate);
            java.time.DayOfWeek dow = d.getDayOfWeek();
            return dow == java.time.DayOfWeek.SATURDAY || dow == java.time.DayOfWeek.SUNDAY;
        } catch (Exception e) {
            return false;
        }
    }

    public AiDto.GoalResponse planGoals(AiDto.GoalRequest request) {
        List<AiDto.GoalPlanEntry> plan = new ArrayList<>();
        double last = request.weeklyEmissions().isEmpty() ? 50 : request.weeklyEmissions().get(request.weeklyEmissions().size() - 1);
        double base = last;

        for (int i = 1; i <= 4; i++) {
            double factor = 1.0 - 0.05 * i;
            double target = Math.max(0, base * factor);
            plan.add(new AiDto.GoalPlanEntry(i, Math.round(target * 100.0) / 100.0, "Lower high-impact daily activities by 5-10%"));
        }

        return new AiDto.GoalResponse(plan);
    }

    public List<String> getSustainabilityFacts() {
        List<String> facts = new ArrayList<>();
        facts.add("🌍 Turning off lights when leaving a room can reduce electricity waste by up to 15%.");
        facts.add("🚲 Cycling 5 km instead of driving saves about 1 kg of CO₂.");
        facts.add("🌱 Producing 1 kg of beef generates about 27 kg of CO₂.");
        facts.add("💧 Fixing a leaking tap can save 11,000 liters of water per year.");
        facts.add("🔌 Unplugging idle devices can reduce home energy usage by up to 10%.");
        return facts;
    }

    public AiDto.ContextTipResponse contextualTip(AiDto.ContextTipRequest request) {
        StringBuilder tip = new StringBuilder();
        if (request.distance() > 20) {
            tip.append("Using public transport for two trips/week can cut ~10% from travel emissions. ");
        } else {
            tip.append("Try walking short trips to save energy and improve health. ");
        }

        if (request.electricity() > 15) {
            tip.append("Reduce AC by 1h/day to save electricity.");
        } else {
            tip.append("Keep electronics off when not in use.");
        }

        String result = tip.toString();
        if (result.length() > 120) {
            result = result.substring(0, 117) + "...";
        }

        return new AiDto.ContextTipResponse(result);
    }

    public AiDto.SimulatorResponse simulate(AiDto.SimulatorRequest request) {
        double reduction = 0;
        List<String> notes = new ArrayList<>();
        for (String action : request.actions()) {
            String low = action.toLowerCase();
            if (low.contains("cycling")) {
                reduction += 5.0;
                notes.add("Cycling three days/week yields ~5kg/month reduction.");
            } else if (low.contains("reduce electricity")) {
                double percent = 0;
                try {
                    percent = Double.parseDouble(low.replaceAll("[^0-9.]", ""));
                } catch (Exception ignored) {
                }
                if (percent > 0) {
                    double extra = request.currentEmission() * (percent / 100.0);
                    reduction += extra;
                    notes.add("Reducing electricity by " + percent + "% gives ~" + Math.round(extra) + "kg/month.");
                }
            } else if (low.contains("led")) {
                reduction += 2.5;
                notes.add("Switching to LED saves ~2.5kg/month.");
            }
        }

        return new AiDto.SimulatorResponse(Math.round(reduction * 100.0) / 100.0, notes);
    }

    public AiDto.ScoreResponse predictScore(AiDto.ScoreRequest request) {
        List<String> scores = new ArrayList<>();
        double base = request.pastMonthlyEmissions().isEmpty() ? 70 : request.pastMonthlyEmissions().get(request.pastMonthlyEmissions().size() - 1);

        for (int i = 1; i <= 3; i++) {
            double projection = Math.max(0, base * (1 - 0.05 * i));
            int score = (int) Math.max(0, Math.min(100, 100 - projection));
            String monthName = java.time.LocalDate.now().plusMonths(i).getMonth().name().substring(0, 1)
                    + java.time.LocalDate.now().plusMonths(i).getMonth().name().substring(1).toLowerCase();
            scores.add(monthName + ": " + score);
        }

        return new AiDto.ScoreResponse(scores);
    }

    public AiDto.ReinforceResponse reinforce(AiDto.ReinforceRequest request) {
        if (request.currentWeekEmission() < request.previousWeekEmission()) {
            return new AiDto.ReinforceResponse("🎉 Great job! You reduced your emissions this week compared to last.", true);
        }
        return new AiDto.ReinforceResponse("🌱 Keep going! Small steps today lead to big impact over time.", false);
    }

    public AiDto.LessonResponse microLearning(AiDto.LessonsRequest request) {
        String topic = request.topic() == null || request.topic().isBlank() ? "Water conservation" : request.topic();
        String fact = switch (topic.toLowerCase()) {
            case "water conservation" -> "Running tap water while brushing wastes about 6 liters per minute.";
            case "energy" -> "Setting your thermostat 1°C lower can cut heating emissions by up to 7%.";
            case "travel" -> "Avoiding one short car trip per day saves ~1.5kg CO₂ per week.";
            default -> "Living sustainably often starts with small, consistent habit changes.";
        };
        return new AiDto.LessonResponse(topic, fact, 10);
    }
}
