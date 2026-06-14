package pe.rodrigo.securityservice.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import pe.rodrigo.securityservice.entity.User;

import java.util.Optional;
import java.util.UUID;

public interface UserRepository extends JpaRepository<User, UUID> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
}