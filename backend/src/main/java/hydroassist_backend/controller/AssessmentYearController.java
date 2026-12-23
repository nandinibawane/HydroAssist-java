package hydroassist_backend.controller;

import hydroassist_backend.entity.AssessmentYear;
import hydroassist_backend.repository.AssessmentYearRepository;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/years")
@CrossOrigin(origins = "http://localhost:5173")
public class AssessmentYearController {

    private final AssessmentYearRepository repository;

    public AssessmentYearController(AssessmentYearRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<AssessmentYear> getAllYears() {
        return repository.findAll();
    }
}