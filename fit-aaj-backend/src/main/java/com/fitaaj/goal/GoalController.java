package com.fitaaj.goal;

import com.fitaaj.user.User;
import com.fitaaj.user.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/goals")
public class GoalController {

    private final GoalRepository goalRepository;
    private final UserRepository userRepository;

    public GoalController(GoalRepository goalRepository, UserRepository userRepository) {
        this.goalRepository = goalRepository;
        this.userRepository = userRepository;
    }

    public record GoalRequest(@NotNull Long userId,
                              @NotNull String title,
                              @NotNull @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate deadline) {}

    @PostMapping
    public ResponseEntity<?> addGoal(@Valid @RequestBody GoalRequest request) {
        User user = userRepository.findById(request.userId()).orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "User not found"));
        }

        Goal goal = new Goal();
        goal.setUser(user);
        goal.setTitle(request.title());
        goal.setDeadline(request.deadline());
        goal.setCompleted(false);
        
        goalRepository.save(goal);
        return ResponseEntity.ok(Map.of("message", "Goal added successfully", "id", goal.getId()));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Goal>> getGoalsByUser(@PathVariable Long userId) {
        return userRepository.findById(userId)
                .map(user -> ResponseEntity.ok(goalRepository.findByUserOrderByDeadlineAsc(user)))
                .orElseGet(() -> ResponseEntity.badRequest().build());
    }

    @PutMapping("/{id}/toggle")
    public ResponseEntity<?> toggleGoal(@PathVariable Long id) {
        Goal goal = goalRepository.findById(id).orElse(null);
        if (goal == null) {
            return ResponseEntity.notFound().build();
        }
        goal.setCompleted(!goal.getCompleted());
        goalRepository.save(goal);
        return ResponseEntity.ok(Map.of("message", "Goal updated successfully", "completed", goal.getCompleted()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteGoal(@PathVariable Long id) {
        if (goalRepository.existsById(id)) {
            goalRepository.deleteById(id);
            return ResponseEntity.ok(Map.of("message", "Goal deleted successfully"));
        }
        return ResponseEntity.notFound().build();
    }
}

