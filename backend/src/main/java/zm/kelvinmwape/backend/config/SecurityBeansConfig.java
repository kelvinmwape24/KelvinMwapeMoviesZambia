package zm.kelvinmwape.backend.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

/**
 * Shared security beans. PasswordEncoder lives here (not in SecurityConfig)
 * so that AuthService can inject it now, before the full security chain is
 * rewritten in Phase D.
 */
@Configuration
public class SecurityBeansConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        // BCrypt with default strength 10. Strong enough today, and the hash
        // format encodes the cost so we can raise it later without breaking
        // existing hashes.
        return new BCryptPasswordEncoder();
    }
}
