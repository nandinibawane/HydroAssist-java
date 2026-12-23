package hydroassist_backend.controller;

import hydroassist_backend.entity.DistrictAssessment;
import hydroassist_backend.repository.DistrictAssessmentRepository;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/district-assessments")
@CrossOrigin(origins = "http://localhost:5173")
public class DistrictAssessmentController {

    private final DistrictAssessmentRepository repository;

    public DistrictAssessmentController(
            DistrictAssessmentRepository repository) {
        this.repository = repository;
    }

    // Get district assessments for a selected year
    @GetMapping
    public List<DistrictAssessment> getAssessments(
            @RequestParam String year) {

        return repository.findByYearLabel(year);
    }
}