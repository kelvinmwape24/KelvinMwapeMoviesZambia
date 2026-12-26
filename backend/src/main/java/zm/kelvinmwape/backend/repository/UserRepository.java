package zm.kelvinmwape.backend.repository;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import zm.kelvinmwape.backend.entity.User;

@Repository
public interface UserRepository extends JpaRepository<User, UUID> {

    /**
     * Case-insensitive lookup by email, eagerly loading roles in the same query.
     * Used at login time, where we must read the user's roles while still
     * inside the transaction/session (User.roles is LAZY).
     */
    @EntityGraph(attributePaths = "roles")
    Optional<User> findByEmailIgnoreCase(String email);

    /**
     * Case-insensitive lookup by username, eagerly loading roles.
     * Login must accept either email or username.
     */
    @EntityGraph(attributePaths = "roles")
    Optional<User> findByUsernameIgnoreCase(String username);

    /**
     * Email/username uniqueness checks for registration.
     * Deliberately case-insensitive to match the V1 unique indexes
     * (uq_users_email_lower, uq_users_username_lower).
     */
    boolean existsByEmailIgnoreCase(String email);

    boolean existsByUsernameIgnoreCase(String username);
}
