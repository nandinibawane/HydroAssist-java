
package hydroassist_backend.controller;

import hydroassist_backend.entity.*;
import hydroassist_backend.repository.*;

import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/area-of-focus")
@CrossOrigin(origins = "http://localhost:5173")
public class AreaOfFocusController {

    private final UnitCategoryRepository categoryRepository;

    public AreaOfFocusController(
            UnitCategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    // Validate and convert year into GWRA format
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

    // GET /api/area-of-focus?year=2025
    @GetMapping
    public List<Map<String, Object>> getAreaOfFocus(
            @RequestParam String year,
            @RequestParam(required = false) String include) {

        String yearLabel = formatYear(year);

        // Fetch category records for selected year
        List<UnitCategory> records =
                categoryRepository.findByYearLabel(yearLabel);

        if (records.isEmpty()) {
            throw new NoSuchElementException(
                    "Taluka assessment data not found for " + yearLabel);
        }

        // Default category
        Set<String> categories = new HashSet<>();
        categories.add("Over-Exploited");

        // Add optional categories
        if (include != null && !include.isBlank()) {

            for (String category : include.split(",")) {

                String value = category.trim().toLowerCase();

                if (value.equals("critical")) {
                    categories.add("Critical");
                }

                if (value.equals("saline")) {
                    categories.add("Saline");
                }
            }
        }

        List<Map<String, Object>> result = new ArrayList<>();

        for (UnitCategory record : records) {

            AssessmentUnit taluka = record.getUnit();

            // Only selected categories
            if (!categories.contains(record.getCategory())) {
                continue;
            }

            // Only taluka-level records
            if (!"taluka".equalsIgnoreCase(taluka.getUnitLevel())) {
                continue;
            }

            AssessmentUnit district = taluka.getParent();

            if (district == null) {
                continue;
            }

            Map<String, Object> districtData =
                    new LinkedHashMap<>();

            districtData.put("id", district.getUnitKey());
            districtData.put("name", district.getName());

            Map<String, Object> data =
                    new LinkedHashMap<>();

            data.put("unitKey", taluka.getUnitKey());
            data.put("name", taluka.getName());
            data.put("sourceName", taluka.getSourceName());
            data.put("district", districtData);
            data.put("category", record.getCategory());

            result.add(data);
        }

        // Sort alphabetically by taluka name
        result.sort(Comparator.comparing(
                d -> d.get("name").toString(),
                String.CASE_INSENSITIVE_ORDER
        ));

        return result;
    }
}
