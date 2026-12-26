package zm.kelvinmwape.backend.repository;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import zm.kelvinmwape.backend.entity.Role;

@Repository
public interface RoleRepository extends JpaRepository<Role, UUID> {

    /**
     * Look up a role by its stable code, e.g. "USER", "MODERATOR", "ADMIN".
     * Registration uses this to attach the USER role to a new account.
     */
    Optional<Role> findByCode(String code);
}
