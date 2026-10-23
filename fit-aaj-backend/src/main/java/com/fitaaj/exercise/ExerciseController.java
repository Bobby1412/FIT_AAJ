package com.fitaaj.exercise;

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
@RequestMapping("/api/exercises")
public class ExerciseController {

    private final ExerciseRepository exerciseRepository;
    private final UserRepository userRepository;

    public ExerciseController(ExerciseRepository exerciseRepository, UserRepository userRepository) {
        this.exerciseRepository = exerciseRepository;
        this.userRepository = userRepository;
    }

    public record ExerciseRequest(@NotNull Long userId,
                                  @NotNull String name,
                                  @NotNull Integer duration,
                                  Integer caloriesBurned,
                                  @NotNull @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {}

    @PostMapping
    public ResponseEntity<?> addExercise(@Valid @RequestBody ExerciseRequest request) {
        User user = userRepository.findById(request.userId()).orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "User not found"));
        }

        Exercise exercise = new Exercise();
        exercise.setUser(user);
        exercise.setName(request.name());
        exercise.setDuration(request.duration());
        exercise.setCaloriesBurned(request.caloriesBurned());
        exercise.setDate(request.date());
        
        exerciseRepository.save(exercise);
        return ResponseEntity.ok(Map.of("message", "Exercise added successfully", "id", exercise.getId()));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Exercise>> getExercisesByUser(@PathVariable Long userId) {
        return userRepository.findById(userId)
                .map(user -> ResponseEntity.ok(exerciseRepository.findByUserOrderByDateDesc(user)))
                .orElseGet(() -> ResponseEntity.badRequest().build());
    }

    @GetMapping("/user/{userId}/date/{date}")
    public ResponseEntity<List<Exercise>> getExercisesByUserAndDate(
            @PathVariable Long userId,
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return userRepository.findById(userId)
                .map(user -> ResponseEntity.ok(exerciseRepository.findByUserAndDate(user, date)))
                .orElseGet(() -> ResponseEntity.badRequest().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteExercise(@PathVariable Long id) {
        if (exerciseRepository.existsById(id)) {
            exerciseRepository.deleteById(id);
            return ResponseEntity.ok(Map.of("message", "Exercise deleted successfully"));
        }
        return ResponseEntity.notFound().build();
    }
}

