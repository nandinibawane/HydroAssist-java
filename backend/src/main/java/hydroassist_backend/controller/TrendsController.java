
package hydroassist_backend.controller;

import hydroassist_backend.entity.DistrictAssessment;
import hydroassist_backend.repository.DistrictAssessmentRepository;

import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

@RestController
@RequestMapping("/api/trends")
@CrossOrigin(origins = "http://localhost:5173")
public class TrendsController {

    private final DistrictAssessmentRepository repository;

    public TrendsController(
            DistrictAssessmentRepository repository) {
        this.repository = repository;
    }

    @GetMapping("/state")
    public List<Map<String, Object>> getStateTrends() {

        List<DistrictAssessment> records =
                repository.findAll();

        Map<String, Map<String, Object>> yearlyData =
                new TreeMap<>();

        for (DistrictAssessment record : records) {

            String year = record.getYearLabel();

            yearlyData.putIfAbsent(year, new LinkedHashMap<>());

            Map<String, Object> data = yearlyData.get(year);

            data.putIfAbsent("year", year);
            data.putIfAbsent("districtCount", 0);

            data.putIfAbsent("totalRechargeHam", BigDecimal.ZERO);
            data.putIfAbsent("totalExtractionHam", BigDecimal.ZERO);
            data.putIfAbsent("totalExtractableHam", BigDecimal.ZERO);

            data.put("districtCount",
                    (int) data.get("districtCount") + 1);

            data.put("totalRechargeHam",
                    ((BigDecimal) data.get("totalRechargeHam"))
                            .add(record.getRechargeTotalHam()));

            data.put("totalExtractionHam",
                    ((BigDecimal) data.get("totalExtractionHam"))
                            .add(record.getExtractionTotalHam()));

            data.put("totalExtractableHam",
                    ((BigDecimal) data.get("totalExtractableHam"))
                            .add(record.getExtractableHam()));
        }

        List<Map<String, Object>> response =
                new ArrayList<>();

        for (Map<String, Object> data : yearlyData.values()) {

            BigDecimal extraction =
                    (BigDecimal) data.get("totalExtractionHam");

            BigDecimal extractable =
                    (BigDecimal) data.get("totalExtractableHam");

            BigDecimal stage = BigDecimal.ZERO;

            if (extractable.compareTo(BigDecimal.ZERO) > 0) {
                stage = extraction
                        .multiply(BigDecimal.valueOf(100))
                        .divide(extractable, 2, RoundingMode.HALF_UP);
            }

            data.put("stagePct", stage);

            response.add(data);
        }

        return response;
    }


    @GetMapping("/district/{unitKey}")
public List<Map<String, Object>> getDistrictTrends(
        @PathVariable String unitKey) {

    List<DistrictAssessment> records =
        repository.findDistrictTrends(unitKey);
        
    List<Map<String, Object>> response = new ArrayList<>();

    for (DistrictAssessment record : records) {

        Map<String, Object> data = new LinkedHashMap<>();

        data.put("unitKey", unitKey);
        data.put("districtName", record.getUnit().getName());
        data.put("year", record.getYearLabel());

        data.put("totalRechargeHam", record.getRechargeTotalHam());
        data.put("totalExtractionHam", record.getExtractionTotalHam());
        data.put("totalExtractableHam", record.getExtractableHam());
        data.put("stagePct", record.getStagePctReported());
        data.put("category", record.getCategoryByStage());

        response.add(data);
    }

    return response;
}
}
