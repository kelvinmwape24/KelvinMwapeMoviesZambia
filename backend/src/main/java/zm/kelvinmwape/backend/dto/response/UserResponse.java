package zm.kelvinmwape.backend.dto.response;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import zm.kelvinmwape.backend.entity.User;

/**
 * Safe representation of a user. Contains no password hash and no internal
 * fields. Built explicitly from the entity via {@link #from(User)} so we never
 * accidentally serialize a lazy collection or a secret.
 */
public class UserResponse {

    private final UUID id;
    private final String displayName;
    private final String username;
    private final String email;
    private final boolean emailVerified;
    private final Instant createdAt;
    private final List<String> roles;

    public UserResponse(UUID id, String displayName, String username, String email,
                        boolean emailVerified, Instant createdAt, List<String> roles) {
        this.id = id;
        this.displayName = displayName;
        this.username = username;
        this.email = email;
        this.emailVerified = emailVerified;
        this.createdAt = createdAt;
        this.roles = roles;
    }

    public static UserResponse from(User user) {
        List<String> roleCodes = user.getRoles().stream()
                .map(r -> r.getCode())
                .sorted()
                .toList();
        return new UserResponse(
                user.getId(),
                user.getDisplayName(),
                user.getUsername(),
                user.getEmail(),
                user.isEmailVerified(),
                user.getCreatedAt(),
                roleCodes
        );
    }

    public UUID getId() { return id; }
    public String getDisplayName() { return displayName; }
    public String getUsername() { return username; }
    public String getEmail() { return email; }
    public boolean isEmailVerified() { return emailVerified; }
    public Instant getCreatedAt() { return createdAt; }
    public List<String> getRoles() { return roles; }
}
