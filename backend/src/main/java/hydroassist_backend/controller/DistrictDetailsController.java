
package hydroassist_backend.controller;

import hydroassist_backend.entity.DistrictAssessment;
import hydroassist_backend.repository.DistrictAssessmentRepository;

import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/districts")
@CrossOrigin(origins = "http://localhost:5173")
public class DistrictDetailsController {

    private final DistrictAssessmentRepository repository;

    public DistrictDetailsController(
            DistrictAssessmentRepository repository) {
        this.repository = repository;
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

    // GET /api/districts/{id}?year=2025
    @GetMapping("/{id}")
    public Map<String, Object> getDistrictDetails(
            @PathVariable String id,
            @RequestParam String year) {

        String yearLabel = formatYear(year);

        // Check whether assessment data exists for this year
        if (repository.findByYearLabel(yearLabel).isEmpty()) {
            throw new NoSuchElementException(
                    "Assessment data not found for " + yearLabel);
        }

        // Find district assessment
        DistrictAssessment record = repository
                .findByUnit_UnitKeyAndYearLabel(id, yearLabel)
                .orElseThrow(() ->
                        new NoSuchElementException(
                                "District not found: " + id
                                        + " for " + yearLabel));

        // Prepare response
        Map<String, Object> response = new LinkedHashMap<>();

        response.put("id", record.getUnit().getUnitKey());
        response.put("name", record.getUnit().getName());
        response.put("sourceName", record.getUnit().getSourceName());
        response.put("year", record.getYearLabel());
        response.put("category", record.getCategoryByStage());

        response.put("verified",
                Boolean.TRUE.equals(record.getVerified()));

        response.put("stageReported",
                round2(record.getStagePctReported()));

        response.put("stageComputed",
                round2(record.getStagePctComputed()));

        response.put("rechargeMonsoonRainfallHam",
                round2(record.getRechargeMonsoonRainfallHam()));

        response.put("rechargeMonsoonOtherHam",
                round2(record.getRechargeMonsoonOtherHam()));

        response.put("rechargeNonmonsoonRainfallHam",
                round2(record.getRechargeNonmonsoonRainfallHam()));

        response.put("rechargeNonmonsoonOtherHam",
                round2(record.getRechargeNonmonsoonOtherHam()));

        response.put("rechargeTotalHam",
                round2(record.getRechargeTotalHam()));

        response.put("naturalDischargesHam",
                round2(record.getNaturalDischargesHam()));

        response.put("extractableHam",
                round2(record.getExtractableHam()));

        response.put("extractionIrrigationHam",
                round2(record.getExtractionIrrigationHam()));

        response.put("extractionIndustrialHam",
                round2(record.getExtractionIndustrialHam()));

        response.put("extractionDomesticHam",
                round2(record.getExtractionDomesticHam()));

        response.put("extractionTotalHam",
                round2(record.getExtractionTotalHam()));

        response.put("domesticAllocationHam",
                round2(record.getDomesticAllocationHam()));

        response.put("netAvailabilityFutureHam",
                round2(record.getNetAvailabilityFutureHam()));

        response.put("allocationTargetYear",
                record.getAllocationTargetYear());

        return response;
    }

    // Round values to 2 decimal places
    private BigDecimal round2(BigDecimal value) {

        if (value == null) {
            return null;
        }

        return value.setScale(2, RoundingMode.HALF_UP);
    }
}
