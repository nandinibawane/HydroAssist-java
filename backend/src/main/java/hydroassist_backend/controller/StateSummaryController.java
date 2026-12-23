
package hydroassist_backend.controller;

import hydroassist_backend.entity.DistrictAssessment;
import hydroassist_backend.entity.ExpectedStateTotal;
import hydroassist_backend.repository.DistrictAssessmentRepository;
import hydroassist_backend.repository.ExpectedStateTotalRepository;

import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.math.BigDecimal;

@RestController
@RequestMapping("/api/state-summary")
@CrossOrigin(origins = "http://localhost:5173")
public class StateSummaryController {

    private final DistrictAssessmentRepository districtRepository;
    private final ExpectedStateTotalRepository expectedRepository;

    public StateSummaryController(
            DistrictAssessmentRepository districtRepository,
            ExpectedStateTotalRepository expectedRepository) {

        this.districtRepository = districtRepository;
        this.expectedRepository = expectedRepository;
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

    // Safely convert null database values into zero
    private double safeValue(BigDecimal value) {
        return value == null ? 0.0 : value.doubleValue();
    }

    // GET /api/state-summary?year=2025
    @GetMapping
    public Map<String, Object> getStateSummary(
            @RequestParam String year) {

        String yearLabel = formatYear(year);

        List<DistrictAssessment> records =
                districtRepository.findByYearLabel(yearLabel);

        if (records.isEmpty()) {
            throw new NoSuchElementException(
                    "District assessment data not found for " + yearLabel);
        }

        // Calculate state totals
        double rechargeHam = 0;
        double extractableHam = 0;
        double extractionHam = 0;

        for (DistrictAssessment record : records) {

            rechargeHam += safeValue(record.getRechargeTotalHam());

            extractableHam += safeValue(record.getExtractableHam());

            extractionHam += safeValue(record.getExtractionTotalHam());
        }

        // Convert HAM into BCM
        double rechargeBcm = rechargeHam / 100000;
        double extractableBcm = extractableHam / 100000;
        double extractionBcm = extractionHam / 100000;

        // Calculate stage of groundwater extraction
        double stagePct = extractableHam == 0
                ? 0
                : (extractionHam / extractableHam) * 100;

        // Retrieve official state totals, if available
        ExpectedStateTotal expected =
                expectedRepository.findById(yearLabel).orElse(null);

        Map<String, Object> computed = new LinkedHashMap<>();

        computed.put("rechargeBcm", rechargeBcm);
        computed.put("extractableBcm", extractableBcm);
        computed.put("extractionBcm", extractionBcm);
        computed.put("stagePct", stagePct);

        Map<String, Object> official = null;

        boolean matchesOfficial = false;

        if (expected != null) {

            official = new LinkedHashMap<>();

            official.put("rechargeBcm", expected.getRechargeBcm());
            official.put("extractableBcm", expected.getExtractableBcm());
            official.put("extractionBcm", expected.getExtractionBcm());
            official.put("stagePct", expected.getStagePct());

            // Compare computed and official values
            matchesOfficial =
                    Math.abs(rechargeBcm -
                            safeValue(expected.getRechargeBcm()))
                            +
                    Math.abs(extractableBcm -
                            safeValue(expected.getExtractableBcm()))
                            +
                    Math.abs(extractionBcm -
                            safeValue(expected.getExtractionBcm()))
                            <= 0.06

                    && Math.abs(stagePct -
                            safeValue(expected.getStagePct()))
                            <= 0.05;
        }

        // Prepare final response
        Map<String, Object> response = new LinkedHashMap<>();

        response.put("year", yearLabel);
        response.put("official", official);
        response.put("computed", computed);
        response.put("matchesOfficial", matchesOfficial);

        return response;
    }
}
