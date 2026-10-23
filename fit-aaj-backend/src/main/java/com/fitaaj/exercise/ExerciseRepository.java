package com.fitaaj.exercise;

import com.fitaaj.user.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface ExerciseRepository extends JpaRepository<Exercise, Long> {
    List<Exercise> findByUserOrderByDateDesc(User user);
    List<Exercise> findByUserAndDate(User user, LocalDate date);
}

