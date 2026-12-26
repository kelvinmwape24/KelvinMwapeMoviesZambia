package zm.kelvinmwape.backend.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/**
 * JWT configuration bound from environment variables.
 *
 * Properties (set in the shell, never committed):
 *   JWT_SECRET  – Base64-encoded signing key. Must decode to >= 32 bytes (HS256).
 *   JWT_EXPIRATION_SECONDS – access-token lifetime, default 900 (15 minutes).
 *
 * Fails fast in {@link #validate()} if the secret is missing or too short,
 * so misconfiguration shows up at startup, not as a mysterious 401 later.
 */
@Component
@ConfigurationProperties(prefix = "app.jwt")
public class JwtProperties {

    private String secret;
    private long expirationSeconds = 900;

    public String getSecret() { return secret; }
    public void setSecret(String secret) { this.secret = secret; }

    public long getExpirationSeconds() { return expirationSeconds; }
    public void setExpirationSeconds(long expirationSeconds) {
        this.expirationSeconds = expirationSeconds;
    }

    @jakarta.annotation.PostConstruct
    public void validate() {
        if (secret == null || secret.isBlank()) {
            throw new IllegalStateException(
                    "JWT_SECRET is not set. Generate one with: "
                    + "openssl rand -base64 48");
        }
        byte[] decoded;
        try {
            decoded = java.util.Base64.getDecoder().decode(secret);
        } catch (IllegalArgumentException ex) {
            throw new IllegalStateException("JWT_SECRET must be valid Base64", ex);
        }
        if (decoded.length < 32) {
            throw new IllegalStateException(
                    "JWT_SECRET must decode to at least 32 bytes (256 bits) for HS256. "
                    + "Got " + decoded.length + " bytes.");
        }
        if (expirationSeconds <= 0) {
            throw new IllegalStateException("app.jwt.expiration-seconds must be positive");
        }
    }
}
