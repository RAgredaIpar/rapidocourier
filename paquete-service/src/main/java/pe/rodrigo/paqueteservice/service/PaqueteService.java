package pe.rodrigo.paqueteservice.service;

import feign.FeignException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import pe.rodrigo.common.dto.ApiResponse;
import pe.rodrigo.common.exception.EntityNotFoundException;
import pe.rodrigo.common.exception.ExternalServiceException;
import pe.rodrigo.common.exception.ForbiddenException;
import pe.rodrigo.common.security.UserContext;
import pe.rodrigo.paqueteservice.client.ClienteClient;
import pe.rodrigo.paqueteservice.client.TrackingClient;
import pe.rodrigo.paqueteservice.dto.request.PaqueteRequestDto;
import pe.rodrigo.paqueteservice.dto.request.TrackingRequestDto;
import pe.rodrigo.paqueteservice.dto.response.ClienteInfoResponseDto;
import pe.rodrigo.paqueteservice.dto.response.PaqueteResponseDto;
import pe.rodrigo.paqueteservice.entity.Categoria;
import pe.rodrigo.paqueteservice.entity.EstadoPaquete;
import pe.rodrigo.paqueteservice.entity.Paquete;
import pe.rodrigo.paqueteservice.repository.CategoriaRepository;
import pe.rodrigo.paqueteservice.repository.PaqueteRepository;

import java.security.SecureRandom;
import java.util.HashSet;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PaqueteService {

    private static final SecureRandom RANDOM = new SecureRandom();
    private static final String TRACKING_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

    private final PaqueteRepository paqueteRepository;
    private final CategoriaRepository categoriaRepository;
    private final ClienteClient clienteClient;
    private final TrackingClient trackingClient;
    private final ModelMapper modelMapper;

    @Transactional
    @io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker(name = "clienteCB")
    public PaqueteResponseDto crearPaquete(PaqueteRequestDto dto) {
        validarPermisosEscritura();

        if (dto.getRemitenteId() != null && dto.getRemitenteId().equals(dto.getDestinatarioId())) {
            throw new IllegalStateException("El remitente y el destinatario no pueden ser el mismo cliente.");
        }

        ClienteInfoResponseDto infoRemitente = obtenerInfoCliente(dto.getRemitenteId());
        ClienteInfoResponseDto infoDestinatario = obtenerInfoCliente(dto.getDestinatarioId());

        Paquete paquete = modelMapper.map(dto, Paquete.class);
        paquete.setPeso(dto.getPesoKg());

        paquete.setNombreRemitente((infoRemitente.getNombres() + " " + infoRemitente.getApellidos()).trim());
        paquete.setNombreDestinatario((infoDestinatario.getNombres() + " " + infoDestinatario.getApellidos()).trim());

        paquete.setRemitenteEmail(infoRemitente.getEmail());
        paquete.setDestinatarioEmail(infoDestinatario.getEmail());

        paquete.setCodigoRastreo(generarCodigoRastreo());
        paquete.setEstado(EstadoPaquete.REGISTRADO);

        List<Categoria> categorias = List.of();
        if (dto.getCategoriaIds() != null && !dto.getCategoriaIds().isEmpty()) {
            categorias = categoriaRepository.findAllById(dto.getCategoriaIds());
            if (categorias.size() != dto.getCategoriaIds().size()) {
                throw new pe.rodrigo.common.exception.EntityNotFoundException("Una o más categorías especificadas no existen.");
            }
        }
        paquete.setCategorias(new HashSet<>(categorias));
        paquete.setCostoEnvio(calcularTarifa(paquete));

        Paquete guardado = paqueteRepository.save(paquete);

        TrackingRequestDto eventoInicial = new TrackingRequestDto(
                guardado.getId(), guardado.getEstado().name(),
                guardado.getSucursalOrigen(), "Ingresado a sistema"
        );
        if (TransactionSynchronizationManager.isActualTransactionActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    registrarTrackingInicialSeguro(eventoInicial);
                }
            });
        } else {
            registrarTrackingInicialSeguro(eventoInicial);
        }

        return modelMapper.map(guardado, PaqueteResponseDto.class);
    }

    private void registrarTrackingInicialSeguro(TrackingRequestDto eventoInicial) {
        try {
            trackingClient.registrarEventoInicial(eventoInicial);
        } catch (Exception e) {
            log.warn("No se pudo iniciar el tracking para el paquete {}: {}", eventoInicial.getPaqueteId(), e.getMessage());
        }
    }

    @Transactional
    public void actualizarEstado(UUID id, EstadoPaquete nuevoEstado) {
        validarPermisosEscritura();

        Paquete paquete = paqueteRepository.findById(id)
                .orElseThrow(() -> new pe.rodrigo.common.exception.EntityNotFoundException("Paquete no encontrado"));

        validarTransicion(paquete.getEstado(), nuevoEstado);

        paquete.setEstado(nuevoEstado);
        paqueteRepository.save(paquete);
    }

    // --- METODOS DE BÚSQUEDA Y FILTRO ---

    public List<PaqueteResponseDto> listarTodos() {
        if ("CLIENTE".equals(UserContext.getRole())) {
            return paqueteRepository.findByRemitenteEmailOrDestinatarioEmail(UserContext.getEmail(), UserContext.getEmail())
                    .stream()
                    .map(p -> modelMapper.map(p, PaqueteResponseDto.class))
                    .collect(Collectors.toList());
        }

        return paqueteRepository.findAll().stream()
                .map(p -> modelMapper.map(p, PaqueteResponseDto.class))
                .collect(Collectors.toList());
    }

    public PaqueteResponseDto buscarPorId(UUID id) {
        Paquete paquete = paqueteRepository.findById(id)
                .orElseThrow(() -> new pe.rodrigo.common.exception.EntityNotFoundException("Paquete no encontrado"));

        if ("CLIENTE".equals(UserContext.getRole())) {
            String email = UserContext.getEmail();
            if (!email.equals(paquete.getRemitenteEmail()) && !email.equals(paquete.getDestinatarioEmail())) {
                throw new ForbiddenException("No tienes permiso para ver este paquete.");
            }
        }

        return modelMapper.map(paquete, PaqueteResponseDto.class);
    }

    public List<PaqueteResponseDto> buscarPorTexto(String texto) {
        List<Paquete> resultados = paqueteRepository.buscarPorTextoParcial(texto);
        if ("CLIENTE".equals(UserContext.getRole())) {
            String email = UserContext.getEmail();
            resultados = resultados.stream()
                    .filter(p -> email != null && (email.equals(p.getRemitenteEmail()) || email.equals(p.getDestinatarioEmail())))
                    .toList();
        }
        return resultados.stream()
                .map(p -> modelMapper.map(p, PaqueteResponseDto.class)).collect(Collectors.toList());
    }

    public List<PaqueteResponseDto> filtrarPorSucursalYEstado(String sucursal, EstadoPaquete estado) {
        List<Paquete> resultados = paqueteRepository.findBySucursalAndEstado(sucursal, estado);
        if ("CLIENTE".equals(UserContext.getRole())) {
            String email = UserContext.getEmail();
            resultados = resultados.stream()
                    .filter(p -> email != null && (email.equals(p.getRemitenteEmail()) || email.equals(p.getDestinatarioEmail())))
                    .toList();
        }
        return resultados.stream()
                .map(p -> modelMapper.map(p, PaqueteResponseDto.class)).collect(Collectors.toList());
    }

    @Transactional
    public void eliminarPaquete(UUID id) {
        if (!"ADMIN".equals(UserContext.getRole())) {
            throw new ForbiddenException("Acceso denegado: Solo el administrador puede eliminar registros.");
        }
        if (!paqueteRepository.existsById(id)) {
            throw new EntityNotFoundException("Paquete no encontrado");
        }
        paqueteRepository.deleteById(id);
    }

    // --- METODOS AUXILIARES ---

    private void validarPermisosEscritura() {
        String role = UserContext.getRole();
        if (!"ADMIN".equals(role) && !"OPERADOR".equals(role)) {
            throw new ForbiddenException("Acceso denegado: Solo ADMIN y OPERADOR pueden realizar esta acción.");
        }
    }

    private ClienteInfoResponseDto obtenerInfoCliente(UUID id) {
        try {
            ApiResponse<ClienteInfoResponseDto> response = clienteClient.buscarPorId(id);
            if (response == null || response.getData() == null) {
                throw new EntityNotFoundException("Cliente no encontrado con ID: " + id);
            }
            return response.getData();
        } catch (FeignException.NotFound e) {
            throw new EntityNotFoundException("Cliente no encontrado con ID: " + id);
        } catch (EntityNotFoundException e) {
            throw e;
        } catch (Exception e) {
            throw new ExternalServiceException("Error al comunicarse con cliente-service: " + e.getMessage());
        }
    }

    private String generarCodigoRastreo() {
        String code;
        do {
            StringBuilder sb = new StringBuilder("RC-");
            for (int i = 0; i < 6; i++) {
                sb.append(TRACKING_CHARS.charAt(RANDOM.nextInt(TRACKING_CHARS.length())));
            }
            code = sb.toString();
        } while (paqueteRepository.existsByCodigoRastreo(code));
        return code;
    }

    private void validarTransicion(EstadoPaquete actual, EstadoPaquete nuevo) {
        if (actual == nuevo) return;
        boolean valida = switch (actual) {
            case REGISTRADO -> (nuevo == EstadoPaquete.EN_ALMACEN || nuevo == EstadoPaquete.CANCELADO);
            case EN_ALMACEN -> (nuevo == EstadoPaquete.EN_RUTA);
            case EN_RUTA -> (nuevo == EstadoPaquete.ENTREGADO);
            case ENTREGADO, CANCELADO -> false;
        };
        if (!valida) {
            throw new IllegalStateException("Transición inválida de " + actual + " a " + nuevo);
        }
    }

    private Double calcularTarifa(Paquete p) {
        double base = 10.0;
        double porPeso = p.getPeso() * 2.5;
        double porValor = p.getValorDeclarado() * 0.05;
        double recargos = p.getCategorias().stream().mapToDouble(Categoria::getRecargo).sum();
        return base + porPeso + porValor + recargos;
    }
}