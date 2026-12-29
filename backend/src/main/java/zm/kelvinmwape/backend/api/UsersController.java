package zm.kelvinmwape.backend.api;

import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import zm.kelvinmwape.backend.dto.response.UserResponse;
import zm.kelvinmwape.backend.repository.UserRepository;

/**
 * Reads the authenticated principal (the JWT subject = user UUID) and looks
 * the user up to return the full profile.
 *
 * The lookup is cheap (primary key) and keeps the response fresh (roles/email
 * could have changed since the token was issued). It does NOT re-validate the
 * password or re-verify the token — that already happened in the JWT filter.
 *
 * NOTE: We use Authentication.getName() instead of @AuthenticationPrincipal String
 * because Spring Security 7 does not reliably inject a plain String principal
 * via @AuthenticationPrincipal. getName() returns the principal String (user UUID).
 * We use findWithRolesById() so roles are loaded eagerly — UserResponse.from()
 * reads the LAZY roles collection.
 */
@RestController
@RequestMapping("/api/v1/users")
public class UsersController {

    private final UserRepository userRepository;

    public UsersController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping("/me")
    public ResponseEntity<UserResponse> me(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            // Should not be reached — the security chain requires authentication.
            return ResponseEntity.status(401).build();
        }
        String userId = authentication.getName();
        return userRepository.findWithRolesById(UUID.fromString(userId))
                .map(UserResponse::from)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(404).build());
    }
}
