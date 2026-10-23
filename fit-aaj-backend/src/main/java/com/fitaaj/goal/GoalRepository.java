package com.fitaaj.goal;

import com.fitaaj.user.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface GoalRepository extends JpaRepository<Goal, Long> {
    List<Goal> findByUserOrderByDeadlineAsc(User user);
}

