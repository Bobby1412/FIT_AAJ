package com.fitaaj.diet;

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
@RequestMapping("/api/diet")
public class DietController {

    private final DietEntryRepository dietEntryRepository;
    private final UserRepository userRepository;

    public DietController(DietEntryRepository dietEntryRepository, UserRepository userRepository) {
        this.dietEntryRepository = dietEntryRepository;
        this.userRepository = userRepository;
    }

    public record DietRequest(@NotNull Long userId,
                              @NotNull String foodName,
                              @NotNull Integer calories,
                              @NotNull String meal,
                              @NotNull @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {}

    @PostMapping
    public ResponseEntity<?> addFood(@Valid @RequestBody DietRequest request) {
        User user = userRepository.findById(request.userId()).orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "User not found"));
        }

        DietEntry dietEntry = new DietEntry();
        dietEntry.setUser(user);
        dietEntry.setFoodName(request.foodName());
        dietEntry.setCalories(request.calories());
        dietEntry.setMeal(request.meal());
        dietEntry.setDate(request.date());
        
        dietEntryRepository.save(dietEntry);
        return ResponseEntity.ok(Map.of("message", "Food added successfully", "id", dietEntry.getId()));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<DietEntry>> getDietEntriesByUser(@PathVariable Long userId) {
        return userRepository.findById(userId)
                .map(user -> ResponseEntity.ok(dietEntryRepository.findByUserOrderByDateDesc(user)))
                .orElseGet(() -> ResponseEntity.badRequest().build());
    }

    @GetMapping("/user/{userId}/date/{date}")
    public ResponseEntity<List<DietEntry>> getDietEntriesByUserAndDate(
            @PathVariable Long userId,
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return userRepository.findById(userId)
                .map(user -> ResponseEntity.ok(dietEntryRepository.findByUserAndDate(user, date)))
                .orElseGet(() -> ResponseEntity.badRequest().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteDietEntry(@PathVariable Long id) {
        if (dietEntryRepository.existsById(id)) {
            dietEntryRepository.deleteById(id);
            return ResponseEntity.ok(Map.of("message", "Food entry deleted successfully"));
        }
        return ResponseEntity.notFound().build();
    }
}

