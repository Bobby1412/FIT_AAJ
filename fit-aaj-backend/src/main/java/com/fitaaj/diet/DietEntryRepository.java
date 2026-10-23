package com.fitaaj.diet;

import com.fitaaj.user.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface DietEntryRepository extends JpaRepository<DietEntry, Long> {
    List<DietEntry> findByUserOrderByDateDesc(User user);
    List<DietEntry> findByUserAndDate(User user, LocalDate date);
}

