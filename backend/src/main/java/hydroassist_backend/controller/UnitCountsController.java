
package hydroassist_backend.controller;

import hydroassist_backend.entity.ExpectedUnitCount;
import hydroassist_backend.entity.UnitCategory;
import hydroassist_backend.entity.AssessmentYear;

import hydroassist_backend.repository.ExpectedUnitCountRepository;
import hydroassist_backend.repository.UnitCategoryRepository;
import hydroassist_backend.repository.AssessmentYearRepository;

import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/unit-counts")
@CrossOrigin(origins = "http://localhost:5173")
public class UnitCountsController {

    private final UnitCategoryRepository categoryRepository;
    private final ExpectedUnitCountRepository expectedRepository;
    private final AssessmentYearRepository yearRepository;

    public UnitCountsController(
            UnitCategoryRepository categoryRepository,
            ExpectedUnitCountRepository expectedRepository,
            AssessmentYearRepository yearRepository) {

        this.categoryRepository = categoryRepository;
        this.expectedRepository = expectedRepository;
        this.yearRepository = yearRepository;
    }

    private static final List<String> CATEGORIES = Arrays.asList(
            "Safe",
            "Semi-Critical",
            "Critical",
            "Over-Exploited",
            "Saline"
    );

    // Validate year format
    private String formatYear(String year) {

        if (year == null || year.trim().isEmpty()) {
            throw new IllegalArgumentException(
                    "Missing year parameter");
        }

        year = year.trim();

        if (year.matches("\\d{4}")) {
            return "GWRA-" + year;
        }

        if (year.matches("GWRA-\\d{4}")) {
            return year;
        }

        throw new IllegalArgumentException(
                "Invalid year format. Use YYYY or GWRA-YYYY");
    }

    // Check whether taluka data exists for the requested year
    private void validateYear(String yearLabel) {

        List<AssessmentYear> availableYears =
                yearRepository.findByHasTalukaTrue();

        boolean exists = availableYears.stream()
                .anyMatch(y -> yearLabel.equals(y.getYearLabel()));

        if (!exists) {
            throw new NoSuchElementException(
                    "Taluka assessment data not found for " + yearLabel);
        }
    }

    // GET /api/unit-counts
    // GET /api/unit-counts?year=2025
    @GetMapping
    public Object getUnitCounts(
            @RequestParam(required = false) String year) {

        if (year == null || year.isBlank()) {
            return getAllYearCounts();
        }

        String yearLabel = formatYear(year);

        validateYear(yearLabel);

        return getCountsForYear(yearLabel);
    }

    // Calculate counts for one year
    private Map<String, Object> getCountsForYear(String yearLabel) {

        List<UnitCategory> records =
                categoryRepository.findByYearLabel(yearLabel);

        if (records.isEmpty()) {
            throw new NoSuchElementException(
                    "Taluka assessment data not found for " + yearLabel);
        }

        Map<String, Integer> counts = new LinkedHashMap<>();

        // Initialize every category with zero
        for (String category : CATEGORIES) {
            counts.put(category, 0);
        }

        // Calculate actual counts
        for (UnitCategory record : records) {

            String category = record.getCategory();

            if (counts.containsKey(category)) {
                counts.put(category, counts.get(category) + 1);
            }
        }

        // Retrieve expected counts
        List<ExpectedUnitCount> expectedRecords =
                expectedRepository.findByYearLabel(yearLabel);

        Map<String, Integer> expected = new LinkedHashMap<>();

        for (ExpectedUnitCount record : expectedRecords) {
            expected.put(record.getCategory(), record.getCount());
        }

        // Calculate total talukas
        int total = counts.values().stream()
                .mapToInt(Integer::intValue)
                .sum();

        // Retrieve verification status
        AssessmentYear assessmentYear =
                yearRepository.findById(yearLabel).orElse(null);

        boolean verified = assessmentYear != null
                && Boolean.TRUE.equals(
                        assessmentYear.getTalukaVerified());

        // Prepare response
        Map<String, Object> response = new LinkedHashMap<>();

        response.put("year", yearLabel);
        response.put("total", total);
        response.put("counts", counts);
        response.put("expected",
                expected.isEmpty() ? null : expected);
        response.put("verified", verified);

        return response;
    }

    // Return counts for all available taluka assessment years
    private List<Map<String, Object>> getAllYearCounts() {

        List<AssessmentYear> assessmentYears =
                yearRepository.findByHasTalukaTrue();

        List<Map<String, Object>> result = new ArrayList<>();

        for (AssessmentYear year : assessmentYears) {

            result.add(getCountsForYear(year.getYearLabel()));
        }

        return result;
    }
}
