package zm.kelvinmwape.backend.api;

import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
public class HealthController {

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of(
            "application", "KelvinMwapeMoviesZambia",
            "brand", "KM Movies Zambia",
            "status", "UP",
            "message", "Entertainment Without Boundaries."
        );
    }
}
