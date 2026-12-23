
package hydroassist_backend.controller;

import hydroassist_backend.entity.*;
import hydroassist_backend.repository.*;

import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.math.BigDecimal;
import java.math.RoundingMode;

@RestController
@RequestMapping("/api/districts")
@CrossOrigin(origins = "http://localhost:5173")
public class DistrictController {

    private final AssessmentUnitRepository unitRepository;
    private final DistrictAssessmentRepository assessmentRepository;
    private final UnitCategoryRepository categoryRepository;

    public DistrictController(
            AssessmentUnitRepository unitRepository,
            DistrictAssessmentRepository assessmentRepository,
            UnitCategoryRepository categoryRepository) {

        this.unitRepository = unitRepository;
        this.assessmentRepository = assessmentRepository;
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

    // Validate whether district assessment data exists
    private void validateYearExists(String yearLabel) {

        boolean exists = !assessmentRepository
                .findByYearLabel(yearLabel)
                .isEmpty();

        if (!exists) {
            throw new NoSuchElementException(
                    "Assessment data not found for " + yearLabel);
        }
    }

    // Convert HAM into BCM
    private BigDecimal toBcm(BigDecimal ham) {

        if (ham == null) return BigDecimal.ZERO;

        return ham.divide(
                new BigDecimal("100000"),
                3,
                RoundingMode.HALF_UP
        );
    }

    // Round values to 2 decimal places
    private BigDecimal round2(BigDecimal value) {

        if (value == null) return BigDecimal.ZERO;

        return value.setScale(2, RoundingMode.HALF_UP);
    }

    // GET /api/districts?year=2025
    @GetMapping
    public List<Map<String, Object>> getAllDistricts(
            @RequestParam String year) {

        String yearLabel = formatYear(year);

        validateYearExists(yearLabel);

        List<DistrictAssessment> assessments =
                assessmentRepository.findByYearLabel(yearLabel);

        List<UnitCategory> categories =
                categoryRepository.findByYearLabel(yearLabel);

        Map<Long, int[]> talukaCounts = new HashMap<>();

        for (UnitCategory category : categories) {

            AssessmentUnit district =
                    category.getUnit().getParent();

            if (district == null) continue;

            int[] counts = talukaCounts.computeIfAbsent(
                    district.getId(), k -> new int[2]
            );

            counts[0]++;

            String name = category.getCategory();

            if ("Critical".equals(name)
                    || "Over-Exploited".equals(name)
                    || "Saline".equals(name)) {

                counts[1]++;
            }
        }

        List<Map<String, Object>> result = new ArrayList<>();

        for (DistrictAssessment da : assessments) {

            AssessmentUnit district = da.getUnit();

            BigDecimal recharge = da.getRechargeTotalHam();
            BigDecimal discharge = da.getNaturalDischargesHam();
            BigDecimal extractable = da.getExtractableHam();
            BigDecimal extraction = da.getExtractionTotalHam();

            int[] counts = talukaCounts.getOrDefault(
                    district.getId(), new int[2]
            );

            Map<String, Object> data = new LinkedHashMap<>();

            data.put("id", district.getUnitKey());
            data.put("name", district.getName());
            data.put("sourceName", district.getSourceName());
            data.put("year", da.getYearLabel());

            data.put("category", da.getCategoryByStage());
            data.put("stageReported",
                    round2(da.getStagePctReported()));
            data.put("stageComputed",
                    round2(da.getStagePctComputed()));

            data.put("verified", da.getVerified());

            data.put("rechargeBcm", toBcm(recharge));
            data.put("naturalDischargesBcm", toBcm(discharge));
            data.put("extractableBcm", toBcm(extractable));
            data.put("extractionBcm", toBcm(extraction));

            data.put("rechargeHam", round2(recharge));
            data.put("naturalDischargesHam", round2(discharge));
            data.put("extractableHam", round2(extractable));
            data.put("extractionHam", round2(extraction));

            data.put("unitsTotal", counts[0]);
            data.put("unitsNeedingAttention", counts[1]);

            result.add(data);
        }

        result.sort(Comparator.comparing(
                d -> d.get("name").toString()
        ));

        return result;
    }
}
