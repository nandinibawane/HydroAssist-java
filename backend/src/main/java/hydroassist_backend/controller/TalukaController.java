
package hydroassist_backend.controller;

import hydroassist_backend.entity.*;
import hydroassist_backend.repository.*;

import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/talukas")
@CrossOrigin(origins = "http://localhost:5173")
public class TalukaController {

    private final UnitCategoryRepository categoryRepository;
    private final AssessmentUnitRepository unitRepository;

    public TalukaController(
            UnitCategoryRepository categoryRepository,
            AssessmentUnitRepository unitRepository) {

        this.categoryRepository = categoryRepository;
        this.unitRepository = unitRepository;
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

    // Check whether district exists
    private AssessmentUnit validateDistrict(String district) {

        if (district == null || district.trim().isEmpty()) {
            throw new IllegalArgumentException(
                    "Missing district parameter");
        }

        AssessmentUnit record = unitRepository
                .findByUnitKey(district.trim())
                .orElseThrow(() ->
                        new NoSuchElementException(
                                "District not found: " + district));

        if (!"district".equalsIgnoreCase(record.getUnitLevel())) {
            throw new NoSuchElementException(
                    "District not found: " + district);
        }

        return record;
    }

    // Groundwater severity order
    private int getSeverityOrder(String category) {

        if (category == null) return 6;

        switch (category) {
            case "Over-Exploited": return 1;
            case "Critical": return 2;
            case "Semi-Critical": return 3;
            case "Saline": return 4;
            case "Safe": return 5;
            default: return 6;
        }
    }

    // GET /api/talukas?district=ahilyanagar&year=2025
    @GetMapping
    public List<Map<String, Object>> getTalukas(
            @RequestParam String district,
            @RequestParam String year) {

        String yearLabel = formatYear(year);

        AssessmentUnit districtRecord =
                validateDistrict(district);

        List<UnitCategory> categories =
                categoryRepository.findByYearLabel(yearLabel);

        if (categories.isEmpty()) {
            throw new NoSuchElementException(
                    "Taluka assessment data not found for " + yearLabel);
        }

        List<Map<String, Object>> result = new ArrayList<>();

        for (UnitCategory category : categories) {

            AssessmentUnit taluka = category.getUnit();

            if (!"taluka".equalsIgnoreCase(taluka.getUnitLevel())) {
                continue;
            }

            AssessmentUnit parent = taluka.getParent();

            if (parent == null ||
                    !parent.getId().equals(districtRecord.getId())) {
                continue;
            }

            Map<String, Object> districtData =
                    new LinkedHashMap<>();

            districtData.put("id", parent.getUnitKey());
            districtData.put("name", parent.getName());

            Map<String, Object> data =
                    new LinkedHashMap<>();

            data.put("unitKey", taluka.getUnitKey());
            data.put("name", taluka.getName());
            data.put("sourceName", taluka.getSourceName());
            data.put("district", districtData);
            data.put("category", category.getCategory());
            data.put("serialInSource",
                    category.getSerialInSource());

            result.add(data);
        }

        // Sort by severity, then taluka name
        result.sort(
                Comparator.comparingInt(
                        (Map<String, Object> d) ->
                                getSeverityOrder(
                                        (String) d.get("category"))
                ).thenComparing(
                        d -> (String) d.get("name"),
                        String.CASE_INSENSITIVE_ORDER
                )
        );

        return result;
    }
}
