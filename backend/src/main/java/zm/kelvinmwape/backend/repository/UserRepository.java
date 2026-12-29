package zm.kelvinmwape.backend.repository;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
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
     * Lookup by id, eagerly loading roles in the same query.
     * Used by GET /users/me — without this, UserResponse.from() touches
     * the LAZY roles collection after the session closes and throws
     * LazyInitializationException (which surfaces as a 401 via /error).
     */
    @EntityGraph(attributePaths = "roles")
    @Query("select u from User u where u.id = :id")
    Optional<User> findWithRolesById(@Param("id") UUID id);

    /**
     * Email/username uniqueness checks for registration.
     * Deliberately case-insensitive to match the V1 unique indexes
     * (uq_users_email_lower, uq_users_username_lower).
     */
    boolean existsByEmailIgnoreCase(String email);

    boolean existsByUsernameIgnoreCase(String username);
}
