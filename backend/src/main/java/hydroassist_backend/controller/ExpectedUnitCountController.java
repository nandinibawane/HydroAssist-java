package hydroassist_backend.controller;

import hydroassist_backend.entity.ExpectedUnitCount;
import hydroassist_backend.repository.ExpectedUnitCountRepository;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/expected-unit-counts")
@CrossOrigin(origins = "http://localhost:5173")
public class ExpectedUnitCountController {

    private final ExpectedUnitCountRepository repository;

    public ExpectedUnitCountController(
            ExpectedUnitCountRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<ExpectedUnitCount> getExpectedCounts(
            @RequestParam String year) {

        return repository.findByYearLabel(year);
    }
}