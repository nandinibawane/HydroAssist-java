package hydroassist_backend.service;

import org.springframework.stereotype.Service;

@Service
public class HealthService {

    public String checkHealth() {
        return "HydroAssist Backend is Running!";
    }
}