package pe.rodrigo.paqueteservice.repository;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import pe.rodrigo.paqueteservice.entity.EstadoPaquete;
import pe.rodrigo.paqueteservice.entity.Paquete;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PaqueteRepository extends JpaRepository<Paquete, UUID> {

    @Override
    @EntityGraph(attributePaths = "categorias")
    List<Paquete> findAll();

    @Override
    @EntityGraph(attributePaths = "categorias")
    Optional<Paquete> findById(UUID id);

    @EntityGraph(attributePaths = "categorias")
    List<Paquete> findByRemitenteEmailOrDestinatarioEmail(String email1, String email2);

    @EntityGraph(attributePaths = "categorias")
    @Query("SELECT p FROM Paquete p WHERE (p.sucursalOrigen = :sucursal OR p.sucursalDestino = :sucursal) AND p.estado = :estado")
    List<Paquete> findBySucursalAndEstado(@Param("sucursal") String sucursal, @Param("estado") EstadoPaquete estado);

    @EntityGraph(attributePaths = "categorias")
    @Query("SELECT p FROM Paquete p WHERE LOWER(p.codigoRastreo) LIKE LOWER(CONCAT('%', :texto, '%')) " +
            "OR LOWER(p.nombreRemitente) LIKE LOWER(CONCAT('%', :texto, '%')) " +
            "OR LOWER(p.nombreDestinatario) LIKE LOWER(CONCAT('%', :texto, '%'))")
    List<Paquete> buscarPorTextoParcial(@Param("texto") String texto);

    boolean existsByCodigoRastreo(String codigoRastreo);
}
