package com.example.carbontracker.config;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.example.carbontracker.model.EmissionFactor;
import com.example.carbontracker.model.UserAccount;
import com.example.carbontracker.repository.EmissionFactorRepository;
import com.example.carbontracker.repository.UserRepository;

@Configuration
public class DataInitializer {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public CommandLineRunner seedData(EmissionFactorRepository factors, UserRepository users, PasswordEncoder encoder) {
        return args -> {
            if (users.count() == 0) {
                users.save(new UserAccount("demo", encoder.encode("demo123")));
            }

            if (factors.count() == 0) {
                // Vehicle
                factors.save(new EmissionFactor("car", "petrol", 0.192));
                factors.save(new EmissionFactor("car", "diesel", 0.171));
                factors.save(new EmissionFactor("car", "hybrid", 0.12));
                factors.save(new EmissionFactor("car", "electric", 0.05));

                // Transport
                factors.save(new EmissionFactor("transport", "bus", 0.05));
                factors.save(new EmissionFactor("transport", "train", 0.04));

                // Flights
                factors.save(new EmissionFactor("flight", "short", 0.16));
                factors.save(new EmissionFactor("flight", "medium", 0.14));
                factors.save(new EmissionFactor("flight", "long", 0.12));

                // Energy
                factors.save(new EmissionFactor("electricity", "grid", 0.475));
                factors.save(new EmissionFactor("electricity", "renewable", 0.05));
                factors.save(new EmissionFactor("electricity", "mixed", 0.26));
                factors.save(new EmissionFactor("gas", "default", 2.05));
                factors.save(new EmissionFactor("water", "default", 0.0003));

                // Diet
                factors.save(new EmissionFactor("diet", "meat-heavy", 7.0));
                factors.save(new EmissionFactor("diet", "average", 5.0));
                factors.save(new EmissionFactor("diet", "pescatarian", 4.0));
                factors.save(new EmissionFactor("diet", "vegetarian", 3.0));
                factors.save(new EmissionFactor("diet", "vegan", 2.0));

                // Shopping
                factors.save(new EmissionFactor("shopping", "clothing", 30));
                factors.save(new EmissionFactor("shopping", "electronics", 150));
            }
        };
    }
}
