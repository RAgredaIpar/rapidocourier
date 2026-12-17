package pe.rodrigo.trackingservice.service;

import feign.FeignException;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.rodrigo.common.exception.EntityNotFoundException;
import pe.rodrigo.common.exception.ExternalServiceException;
import pe.rodrigo.common.exception.ForbiddenException;
import pe.rodrigo.common.security.UserContext;
import pe.rodrigo.trackingservice.client.PaqueteClient;
import pe.rodrigo.trackingservice.dto.request.TrackingRequestDto;
import pe.rodrigo.trackingservice.dto.response.TrackingResponseDto;
import pe.rodrigo.trackingservice.entity.EventoTracking;
import pe.rodrigo.trackingservice.repository.EventoTrackingRepository;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TrackingService {

    private final EventoTrackingRepository trackingRepository;
    private final PaqueteClient paqueteClient;
    private final ModelMapper modelMapper;

    @Transactional
    @CircuitBreaker(name = "paqueteCB", fallbackMethod = "fallbackRegistrarEvento")
    public TrackingResponseDto registrarEvento(TrackingRequestDto dto) {
        String role = UserContext.getRole();
        if (!"ADMIN".equals(role) && !"OPERADOR".equals(role)) {
            throw new ForbiddenException("Acceso denegado: Solo el personal autorizado (Admin/Operador) puede registrar eventos de tracking.");
        }

        paqueteClient.buscarPorId(dto.getPaqueteId());
        if (dto.getEstado() != pe.rodrigo.trackingservice.entity.EstadoTracking.REGISTRADO) {
            paqueteClient.actualizarEstadoPaquete(dto.getPaqueteId(), dto.getEstado().name());
        }

        EventoTracking evento = modelMapper.map(dto, EventoTracking.class);
        EventoTracking guardado = trackingRepository.save(evento);

        return modelMapper.map(guardado, TrackingResponseDto.class);
    }

    public TrackingResponseDto fallbackRegistrarEvento(TrackingRequestDto dto, Throwable ex) {
        if (ex instanceof ForbiddenException fe) {
            throw fe;
        }
        if (ex instanceof IllegalStateException ise) {
            throw ise;
        }
        if (ex instanceof EntityNotFoundException enf) {
            throw enf;
        }
        if (ex instanceof FeignException.Conflict) {
            throw new IllegalStateException("Transición de estado inválida para el paquete.");
        }
        if (ex instanceof FeignException.NotFound) {
            throw new EntityNotFoundException("Paquete no encontrado con ID: " + dto.getPaqueteId());
        }
        if (ex instanceof FeignException.Forbidden) {
            throw new ForbiddenException("Acceso denegado al paquete.");
        }
        throw new ExternalServiceException("El servicio de paquetes no responde. No se puede registrar el tracking en este momento.");
    }

    public List<TrackingResponseDto> obtenerHistorialPorPaquete(UUID paqueteId) {
        if ("CLIENTE".equals(UserContext.getRole())) {
            try {
                paqueteClient.buscarPorId(paqueteId);
            } catch (FeignException.Forbidden ex) {
                throw new ForbiddenException("No tienes permiso para ver el historial de este paquete.");
            } catch (FeignException.NotFound ex) {
                throw new EntityNotFoundException("Paquete no encontrado con ID: " + paqueteId);
            }
        }
        return trackingRepository.findByPaqueteIdOrderByCreatedAtDesc(paqueteId)
                .stream()
                .map(evento -> modelMapper.map(evento, TrackingResponseDto.class))
                .collect(Collectors.toList());
    }
}
