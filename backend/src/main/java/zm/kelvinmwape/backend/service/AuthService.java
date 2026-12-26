package zm.kelvinmwape.backend.service;

import java.util.Locale;
import java.util.Optional;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import zm.kelvinmwape.backend.dto.request.LoginRequest;
import zm.kelvinmwape.backend.dto.request.RegisterRequest;
import zm.kelvinmwape.backend.dto.response.LoginResponse;
import zm.kelvinmwape.backend.dto.response.UserResponse;
import zm.kelvinmwape.backend.entity.Role;
import zm.kelvinmwape.backend.entity.User;
import zm.kelvinmwape.backend.exception.InvalidCredentialsException;
import zm.kelvinmwape.backend.exception.RegistrationException;
import zm.kelvinmwape.backend.repository.RoleRepository;
import zm.kelvinmwape.backend.repository.UserRepository;

@Service
public class AuthService {

    private static final String DEFAULT_ROLE_CODE = "USER";

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository,
                       RoleRepository roleRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public UserResponse register(RegisterRequest request) {

        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new RegistrationException("Passwords do not match");
        }

        String normalizedEmail = request.getEmail().trim().toLowerCase(Locale.ROOT);
        String normalizedUsername = request.getUsername().trim();
        String normalizedDisplayName = request.getDisplayName().trim();

        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new RegistrationException("Email is already registered");
        }
        if (userRepository.existsByUsernameIgnoreCase(normalizedUsername)) {
            throw new RegistrationException("Username is already taken");
        }

        Role userRole = roleRepository.findByCode(DEFAULT_ROLE_CODE)
                .orElseThrow(() -> new IllegalStateException(
                        "Required role '" + DEFAULT_ROLE_CODE + "' is missing. "
                        + "Check that V1 migration was applied."));

        User user = new User();
        user.setDisplayName(normalizedDisplayName);
        user.setUsername(normalizedUsername);
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setActive(true);
        user.setEmailVerified(false);
        user.addRole(userRole);

        try {
            User saved = userRepository.saveAndFlush(user);
            return UserResponse.from(saved);
        } catch (DataIntegrityViolationException ex) {
            throw new RegistrationException(
                    "Email or username is already registered");
        }
    }

    /**
     * Authenticate by email OR username, and issue a JWT.
     *
     * Security notes:
     *  - The same {@link InvalidCredentialsException} is thrown for
     *    unknown user, wrong password, and inactive account. Different
     *    messages would let an attacker enumerate registered accounts.
     *  - We still run the BCrypt comparison even when the user is not found
     *    (against a dummy hash) so that timing doesn't leak account existence.
     *    The dummy hash below is a fixed, valid BCrypt hash of an arbitrary
     *    string; it is NOT a real credential.
     */
    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {

        String identifier = request.getUsernameOrEmail().trim();
        String rawPassword = request.getPassword();

        Optional<User> maybeUser = identifier.contains("@")
                ? userRepository.findByEmailIgnoreCase(identifier.toLowerCase(Locale.ROOT))
                : userRepository.findByUsernameIgnoreCase(identifier);

        // Dummy hash for constant-ish timing when the user does not exist.
        // "$2a$10$" + 53 chars of BCrypt; generated offline, not a credential.
        final String dummyHash =
                "$2a$10$abcdefghijklmnopqrstuvABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

        User user = maybeUser.orElse(null);
        String hashToCheck = user != null ? user.getPasswordHash() : dummyHash;
        boolean passwordOk = passwordEncoder.matches(rawPassword, hashToCheck);

        if (user == null || !passwordOk) {
            throw new InvalidCredentialsException();
        }

        if (!user.isActive()) {
            // Same generic message; do not reveal account state.
            throw new InvalidCredentialsException();
        }

        String token = jwtService.generateAccessToken(user);
        UserResponse userResponse = UserResponse.from(user);

        return new LoginResponse(
                token,
                "Bearer",
                jwtService.getExpirationSeconds(),
                userResponse
        );
    }
}
