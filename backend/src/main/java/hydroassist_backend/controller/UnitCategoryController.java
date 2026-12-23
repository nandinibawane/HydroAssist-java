package hydroassist_backend.controller;

import hydroassist_backend.entity.UnitCategory;
import hydroassist_backend.repository.UnitCategoryRepository;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/categories")
@CrossOrigin(origins = "http://localhost:5173")
public class UnitCategoryController {

    private final UnitCategoryRepository repository;

    public UnitCategoryController(UnitCategoryRepository repository) {
        this.repository = repository;
    }

    // Get categories for a particular assessment year
    @GetMapping
    public List<UnitCategory> getCategories(
            @RequestParam String year) {

        return repository.findByYearLabel(year);
    }
}