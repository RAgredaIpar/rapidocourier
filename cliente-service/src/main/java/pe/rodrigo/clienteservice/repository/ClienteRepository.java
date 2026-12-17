package pe.rodrigo.clienteservice.repository;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import pe.rodrigo.clienteservice.entity.Cliente;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ClienteRepository extends JpaRepository<Cliente, UUID> {
    @Override
    @EntityGraph(attributePaths = "direcciones")
    List<Cliente> findAll();

    @Override
    @EntityGraph(attributePaths = "direcciones")
    Optional<Cliente> findById(UUID id);

    boolean existsByEmail(String email);
    boolean existsByDni(String dni);
    boolean existsByEmailAndIdNot(String email, UUID id);
}
