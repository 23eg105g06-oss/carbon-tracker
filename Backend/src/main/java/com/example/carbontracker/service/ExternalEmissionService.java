package com.example.carbontracker.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;
import java.util.OptionalDouble;

@Service
public class ExternalEmissionService {

    private static final Logger logger = LoggerFactory.getLogger(ExternalEmissionService.class);

    private final RestTemplate restTemplate;
    private final boolean enabled;
    private final String apiBaseUrl;
    private final String apiKey;

    public ExternalEmissionService(RestTemplate restTemplate,
                                   @Value("${external.emission.api.enabled:false}") boolean enabled,
                                   @Value("${external.emission.api.url:https://api.climatiq.io/v1}") String apiBaseUrl,
                                   @Value("${external.emission.api.key:}") String apiKey) {
        this.restTemplate = restTemplate;
        this.enabled = enabled;
        this.apiBaseUrl = apiBaseUrl;
        this.apiKey = apiKey;
    }

    public OptionalDouble getExternalFactor(String category, String subtype) {
        if (!enabled || apiKey == null || apiKey.isBlank()) {
            return OptionalDouble.empty();
        }

        String activityId = toClimatiqActivityId(category, subtype);
        if (activityId == null) {
            return OptionalDouble.empty();
        }

        String endpoint = apiBaseUrl + "/estimate";

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(apiKey);

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("emission_factor", Map.of("activity_id", activityId));
        requestBody.put("parameters", Map.of("distance", 1, "distance_unit", "km"));

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);

        try {
            ResponseEntity<Map> response = restTemplate.exchange(endpoint, HttpMethod.POST, request, Map.class);
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                Object co2e = response.getBody().get("co2e");
                if (co2e instanceof Number) {
                    double value = ((Number) co2e).doubleValue();
                    return OptionalDouble.of(value);
                }
            }
        } catch (HttpClientErrorException e) {
            logger.warn("External emission API error: status={}, response={}", e.getStatusCode(), e.getResponseBodyAsString());
        } catch (Exception e) {
            logger.warn("External emission API failure", e);
        }

        return OptionalDouble.empty();
    }

    private String toClimatiqActivityId(String category, String subtype) {
        switch (category) {
            case "car":
                String fuel = subtype.toLowerCase();
                if (fuel.isEmpty()) fuel = "gasoline";
                if (fuel.equals("petrol")) fuel = "gasoline";
                if (fuel.equals("hybrid")) fuel = "gasoline";
                return String.format("passenger_vehicle-vehicle_type_car-fuel_source_%s", fuel);
            case "bus":
                return "passenger_vehicle-vehicle_type_bus-fuel_source_diesel";
            case "train":
                return "passenger_train";
            case "flight":
                switch (subtype.toLowerCase()) {
                    case "short":
                        return "passenger_flight-accumulated_distance_0_to_700";
                    case "medium":
                        return "passenger_flight-accumulated_distance_700_to_2600";
                    case "long":
                        return "passenger_flight-accumulated_distance_2600_plus";
                    default:
                        return "passenger_flight-accumulated_distance_0_to_700";
                }
            case "electricity":
                return "electricity_grid";
            default:
                return null;
        }
    }
}
