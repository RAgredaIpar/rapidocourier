package pe.rodrigo.trackingservice.service;

import feign.FeignException;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InOrder;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.modelmapper.ModelMapper;
import pe.rodrigo.common.dto.ApiResponse;
import pe.rodrigo.common.exception.ExternalServiceException;
import pe.rodrigo.common.exception.ForbiddenException;
import pe.rodrigo.common.security.UserContext;
import pe.rodrigo.trackingservice.client.PaqueteClient;
import pe.rodrigo.trackingservice.dto.request.TrackingRequestDto;
import pe.rodrigo.trackingservice.dto.response.TrackingResponseDto;
import pe.rodrigo.trackingservice.entity.EstadoTracking;
import pe.rodrigo.trackingservice.entity.EventoTracking;
import pe.rodrigo.trackingservice.repository.EventoTrackingRepository;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TrackingServiceTest {

    @Mock
    private EventoTrackingRepository trackingRepository;

    @Mock
    private PaqueteClient paqueteClient;

    @Mock
    private ModelMapper modelMapper;

    @InjectMocks
    private TrackingService trackingService;

    @BeforeEach
    void setUp() {
        UserContext.setRole("ADMIN");
    }

    @AfterEach
    void tearDown() {
        UserContext.clear();
    }

    @Test
    void registrarEvento_ActualizaPaqueteAntesDeGuardarEvento() {
        UUID paqueteId = UUID.randomUUID();
        TrackingRequestDto dto = new TrackingRequestDto();
        dto.setPaqueteId(paqueteId);
        dto.setEstado(EstadoTracking.EN_RUTA);
        dto.setUbicacionActual("Lima");

        EventoTracking entidad = new EventoTracking();
        entidad.setPaqueteId(paqueteId);
        entidad.setEstado(EstadoTracking.EN_RUTA);

        TrackingResponseDto respuesta = new TrackingResponseDto();
        respuesta.setPaqueteId(paqueteId);
        respuesta.setEstado(EstadoTracking.EN_RUTA);

        when(paqueteClient.buscarPorId(paqueteId)).thenReturn(ApiResponse.success("OK", null));
        when(modelMapper.map(dto, EventoTracking.class)).thenReturn(entidad);
        when(trackingRepository.save(entidad)).thenReturn(entidad);
        when(modelMapper.map(entidad, TrackingResponseDto.class)).thenReturn(respuesta);

        TrackingResponseDto resultado = trackingService.registrarEvento(dto);

        assertNotNull(resultado);
        assertEquals(EstadoTracking.EN_RUTA, resultado.getEstado());

        InOrder order = inOrder(paqueteClient, trackingRepository);
        order.verify(paqueteClient).buscarPorId(paqueteId);
        order.verify(paqueteClient).actualizarEstadoPaquete(paqueteId, "EN_RUTA");
        order.verify(trackingRepository).save(entidad);
    }

    @Test
    void registrarEvento_EstadoRegistrado_NoLlamaActualizarEstadoPaquete() {
        UUID paqueteId = UUID.randomUUID();
        TrackingRequestDto dto = new TrackingRequestDto();
        dto.setPaqueteId(paqueteId);
        dto.setEstado(EstadoTracking.REGISTRADO);
        dto.setUbicacionActual("Lima");

        EventoTracking entidad = new EventoTracking();
        entidad.setPaqueteId(paqueteId);
        entidad.setEstado(EstadoTracking.REGISTRADO);

        TrackingResponseDto respuesta = new TrackingResponseDto();
        respuesta.setPaqueteId(paqueteId);
        respuesta.setEstado(EstadoTracking.REGISTRADO);

        when(paqueteClient.buscarPorId(paqueteId)).thenReturn(ApiResponse.success("OK", null));
        when(modelMapper.map(dto, EventoTracking.class)).thenReturn(entidad);
        when(trackingRepository.save(entidad)).thenReturn(entidad);
        when(modelMapper.map(entidad, TrackingResponseDto.class)).thenReturn(respuesta);

        TrackingResponseDto resultado = trackingService.registrarEvento(dto);

        assertNotNull(resultado);
        verify(paqueteClient, times(1)).buscarPorId(paqueteId);
        verify(paqueteClient, never()).actualizarEstadoPaquete(any(), anyString());
        verify(trackingRepository, times(1)).save(entidad);
    }

    @Test
    void registrarEvento_SiFallaActualizacionEnPaquete_NoGuardaEventoHuerfano() {
        UUID paqueteId = UUID.randomUUID();
        TrackingRequestDto dto = new TrackingRequestDto();
        dto.setPaqueteId(paqueteId);
        dto.setEstado(EstadoTracking.ENTREGADO);

        when(paqueteClient.buscarPorId(paqueteId)).thenReturn(ApiResponse.success("OK", null));
        doThrow(new IllegalStateException("Transición inválida")).when(paqueteClient).actualizarEstadoPaquete(paqueteId, "ENTREGADO");

        assertThrows(IllegalStateException.class, () -> trackingService.registrarEvento(dto));
        verify(trackingRepository, never()).save(any());
    }

    @Test
    void registrarEvento_RolNuloOCliente_LanzaExcepcion() {
        UserContext.clear();
        TrackingRequestDto dto = new TrackingRequestDto();
        dto.setPaqueteId(UUID.randomUUID());

        assertThrows(ForbiddenException.class, () -> trackingService.registrarEvento(dto));

        UserContext.setRole("CLIENTE");
        assertThrows(ForbiddenException.class, () -> trackingService.registrarEvento(dto));
        verify(trackingRepository, never()).save(any());
    }

    @Test
    void fallbackRegistrarEvento_PropagaNegocioYEnvuelveFalloRemoto() {
        TrackingRequestDto dto = new TrackingRequestDto();

        assertThrows(ForbiddenException.class,
                () -> trackingService.fallbackRegistrarEvento(dto, new ForbiddenException("Acceso denegado")));

        assertThrows(IllegalStateException.class,
                () -> trackingService.fallbackRegistrarEvento(dto, mock(FeignException.Conflict.class)));

        assertThrows(ExternalServiceException.class,
                () -> trackingService.fallbackRegistrarEvento(dto, new RuntimeException("Timeout")));
    }

    @Test
    void obtenerHistorialPorPaquete_RolCliente_ValidaPertenenciaEnPaqueteService() {
        UUID paqueteId = UUID.randomUUID();
        UserContext.setRole("CLIENTE");
        doThrow(mock(FeignException.Forbidden.class)).when(paqueteClient).buscarPorId(paqueteId);

        assertThrows(ForbiddenException.class, () -> trackingService.obtenerHistorialPorPaquete(paqueteId));
        verify(trackingRepository, never()).findByPaqueteIdOrderByCreatedAtDesc(any());
    }

    @Test
    void obtenerHistorialPorPaquete_RetornaLista() {
        UUID paqueteId = UUID.randomUUID();
        EventoTracking evento = new EventoTracking();
        evento.setPaqueteId(paqueteId);
        TrackingResponseDto dto = new TrackingResponseDto();
        dto.setPaqueteId(paqueteId);

        when(trackingRepository.findByPaqueteIdOrderByCreatedAtDesc(paqueteId)).thenReturn(List.of(evento));
        when(modelMapper.map(evento, TrackingResponseDto.class)).thenReturn(dto);

        List<TrackingResponseDto> historial = trackingService.obtenerHistorialPorPaquete(paqueteId);

        assertEquals(1, historial.size());
        assertEquals(paqueteId, historial.get(0).getPaqueteId());
    }
}
