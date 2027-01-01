package zm.kelvinmwape.backend.api;

import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Temporary admin probe endpoint. Exists to verify that the
 * {@code hasRole("ADMIN")} rule in SecurityConfig works end to end.
 * Real admin endpoints will replace this in a later stage.
 */
@RestController
@RequestMapping("/api/v1/admin")
public class AdminController {

    @GetMapping("/ping")
    public Map<String, String> ping() {
        return Map.of("status", "admin-ok");
    }
}
