
package hydroassist_backend.controller;

import hydroassist_backend.entity.*;
import hydroassist_backend.repository.*;

import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/unit-timeline")
@CrossOrigin(origins = "http://localhost:5173")
public class UnitTimelineController {

    private final AssessmentUnitRepository unitRepository;
    private final AssessmentYearRepository yearRepository;
    private final UnitCategoryRepository categoryRepository;

    public UnitTimelineController(
            AssessmentUnitRepository unitRepository,
            AssessmentYearRepository yearRepository,
            UnitCategoryRepository categoryRepository) {

        this.unitRepository = unitRepository;
        this.yearRepository = yearRepository;
        this.categoryRepository = categoryRepository;
    }

    // GET /api/unit-timeline/{unitKey}
    @GetMapping("/{unitKey}")
    public Map<String, Object> getUnitTimeline(
            @PathVariable String unitKey) {

        // Validate unit key
        if (unitKey == null || unitKey.isBlank()) {
            throw new IllegalArgumentException(
                    "Unit key cannot be empty");
        }

        // Find taluka
        AssessmentUnit unit = unitRepository
                .findByUnitKey(unitKey)
                .orElseThrow(() ->
                        new NoSuchElementException(
                                "Taluka not found: " + unitKey));

        // Ensure requested unit is a taluka
        if (!"taluka".equalsIgnoreCase(unit.getUnitLevel())) {
            throw new IllegalArgumentException(
                    "The requested unit is not a taluka");
        }

        // Get parent district
        AssessmentUnit parent = unit.getParent();

        if (parent == null) {
            throw new NoSuchElementException(
                    "District information not found for taluka: " + unitKey);
        }

        Map<String, Object> district = new LinkedHashMap<>();

        district.put("id", parent.getUnitKey());
        district.put("name", parent.getName());

        // Get all years having taluka assessment data
        List<AssessmentYear> years =
                yearRepository.findByHasTalukaTrue();

        // Ensure chronological order
        years.sort(Comparator.comparing(
                AssessmentYear::getYearLabel));

        List<Map<String, Object>> timeline = new ArrayList<>();

        for (AssessmentYear year : years) {

            List<UnitCategory> records =
                    categoryRepository.findByYearLabel(
                            year.getYearLabel());

            UnitCategory matched = null;

            for (UnitCategory record : records) {

                if (record.getUnit().getId()
                        .equals(unit.getId())) {

                    matched = record;
                    break;
                }
            }

            Map<String, Object> entry = new LinkedHashMap<>();

            entry.put("year", year.getYearLabel());

            entry.put("category",
                    matched == null
                            ? null
                            : matched.getCategory());

            entry.put("present", matched != null);

            timeline.add(entry);
        }

        // Prepare response
        Map<String, Object> response = new LinkedHashMap<>();

        response.put("unitKey", unit.getUnitKey());
        response.put("name", unit.getName());
        response.put("district", district);
        response.put("timeline", timeline);

        return response;
    }
}
