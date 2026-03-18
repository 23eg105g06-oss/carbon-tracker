package com.example.carbontracker.dto;

import java.util.Map;

public class ActivityRequest {

    private String kind;
    private double value;
    private Map<String,Object> details;

    public String getKind() { return kind; }
    public void setKind(String kind) { this.kind = kind; }

    public double getValue() { return value; }
    public void setValue(double value) { this.value = value; }

    public Map<String,Object> getDetails() { return details; }
    public void setDetails(Map<String,Object> details) { this.details = details; }

}