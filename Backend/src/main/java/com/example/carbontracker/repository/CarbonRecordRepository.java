package com.example.carbontracker.repository;

import com.example.carbontracker.model.CarbonRecord;
import com.example.carbontracker.model.UserAccount;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;

@Repository
public interface CarbonRecordRepository extends JpaRepository<CarbonRecord, Long> {
    List<CarbonRecord> findByUserOrderByRecordedAtDesc(UserAccount user);
    List<CarbonRecord> findByUserAndRecordedAtBetween(UserAccount user, Instant start, Instant end);
}
