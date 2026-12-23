package hydroassist_backend.controller;

import hydroassist_backend.service.HealthService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HealthController {

    private final HealthService healthService;

    // Constructor Injection
    public HealthController(HealthService healthService) {
        this.healthService = healthService;
    }

    @GetMapping("/api/health")
    public String healthCheck() {
        return healthService.checkHealth();
    }
}