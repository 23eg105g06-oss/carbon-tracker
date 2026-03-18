package com.example.carbontracker.model;

import java.time.LocalDate;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class Activity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String type;
    private double value;
    private String unit;
    private LocalDate date;

    public Activity(){}

    public Activity(String type, double value, String unit, LocalDate date) {
        this.type = type;
        this.value = value;
        this.unit = unit;
        this.date = date;
    }

    public Long getId() { return id; }
    public String getType() { return type; }
    public double getValue() { return value; }
    public String getUnit() { return unit; }
    public LocalDate getDate() { return date; }

    public void setType(String type) { this.type = type; }
    public void setValue(double value) { this.value = value; }
    public void setUnit(String unit) { this.unit = unit; }
    public void setDate(LocalDate date) { this.date = date; }
}