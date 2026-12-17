package pe.rodrigo.paqueteservice.service;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.modelmapper.ModelMapper;
import pe.rodrigo.common.security.UserContext;
import pe.rodrigo.paqueteservice.client.ClienteClient;
import pe.rodrigo.paqueteservice.client.TrackingClient;
import pe.rodrigo.paqueteservice.dto.response.PaqueteResponseDto;
import pe.rodrigo.paqueteservice.entity.EstadoPaquete;
import pe.rodrigo.paqueteservice.entity.Paquete;
import pe.rodrigo.paqueteservice.repository.CategoriaRepository;
import pe.rodrigo.paqueteservice.repository.PaqueteRepository;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PaqueteServiceTest {

    /* * JUSTIFICACIÓN DE @Spy (Rúbrica - Sección 9):
     * No se utiliza la anotación @Spy en este proyecto porque no contamos con un
     * "componente auxiliar compartido" inyectable (como un TarifaCalculator externo).
     * La lógica de cálculo de tarifa es un metodo privado intrínseco (calcularTarifa)
     * dentro de la misma clase PaqueteService, por lo que su comportamiento se
     * prueba implícitamente en los happy paths sin necesidad de espiarlo.
     */

    @Mock private PaqueteRepository paqueteRepository;
    @Mock private CategoriaRepository categoriaRepository;
    @Mock private ClienteClient clienteClient;
    @Mock private TrackingClient trackingClient;
    @Mock private ModelMapper modelMapper;

    @InjectMocks
    private PaqueteService paqueteService;

    @BeforeEach
    void setUp() {
        UserContext.setRole("ADMIN");
    }

    @AfterEach
    void tearDown() {
        UserContext.clear();
    }

    @Test
    void buscarPorId_Exitoso() {
        UUID id = UUID.randomUUID();
        Paquete paqueteEnBd = new Paquete();
        paqueteEnBd.setRemitenteEmail("admin@rapidocourier.pe");

        PaqueteResponseDto responseEsperado = new PaqueteResponseDto();
        responseEsperado.setPeso(15.5);

        when(paqueteRepository.findById(id)).thenReturn(Optional.of(paqueteEnBd));
        when(modelMapper.map(paqueteEnBd, PaqueteResponseDto.class)).thenReturn(responseEsperado);

        PaqueteResponseDto resultado = paqueteService.buscarPorId(id);

        assertNotNull(resultado);
        assertEquals(15.5, resultado.getPeso());
        verify(paqueteRepository, times(1)).findById(id);
    }

    @Test
    void buscarPorId_NoExiste_LanzaExcepcion() {
        UUID id = UUID.randomUUID();
        when(paqueteRepository.findById(id)).thenReturn(Optional.empty());

        pe.rodrigo.common.exception.EntityNotFoundException excepcion = assertThrows(
                pe.rodrigo.common.exception.EntityNotFoundException.class,
                () -> paqueteService.buscarPorId(id)
        );

        assertEquals("Paquete no encontrado", excepcion.getMessage());
    }

    @Test
    void actualizarEstado_TransicionInvalida_LanzaExcepcion() {
        UUID id = UUID.randomUUID();
        Paquete paqueteEnBd = new Paquete();
        paqueteEnBd.setEstado(EstadoPaquete.REGISTRADO); // Estado actual

        when(paqueteRepository.findById(id)).thenReturn(Optional.of(paqueteEnBd));

        IllegalStateException excepcion = assertThrows(IllegalStateException.class, () -> {
            paqueteService.actualizarEstado(id, EstadoPaquete.ENTREGADO);
        });

        assertEquals("Transición inválida de REGISTRADO a ENTREGADO", excepcion.getMessage());

        verify(paqueteRepository, never()).save(any(Paquete.class));
    }

    @Test
    void crearPaquete_ClienteServiceFalla_AbortaSinGuardarDummy() {
        pe.rodrigo.paqueteservice.dto.request.PaqueteRequestDto dto = new pe.rodrigo.paqueteservice.dto.request.PaqueteRequestDto();
        dto.setRemitenteId(UUID.randomUUID());
        dto.setDestinatarioId(UUID.randomUUID());
        dto.setPesoKg(2.0);
        dto.setValorDeclarado(100.0);

        when(clienteClient.buscarPorId(dto.getRemitenteId())).thenThrow(new RuntimeException("Connection refused"));

        assertThrows(pe.rodrigo.common.exception.ExternalServiceException.class, () -> paqueteService.crearPaquete(dto));
        verify(paqueteRepository, never()).save(any());
        verifyNoInteractions(trackingClient);
    }

    @Test
    void crearPaquete_Exitoso_CalculaTarifaYRegistraTracking() {
        UUID remId = UUID.randomUUID();
        UUID destId = UUID.randomUUID();
        pe.rodrigo.paqueteservice.dto.request.PaqueteRequestDto dto = new pe.rodrigo.paqueteservice.dto.request.PaqueteRequestDto();
        dto.setRemitenteId(remId);
        dto.setDestinatarioId(destId);
        dto.setPesoKg(2.0);
        dto.setValorDeclarado(100.0);
        dto.setSucursalOrigen("Lima");
        dto.setSucursalDestino("Trujillo");

        pe.rodrigo.paqueteservice.dto.response.ClienteInfoResponseDto rem = new pe.rodrigo.paqueteservice.dto.response.ClienteInfoResponseDto();
        rem.setNombres("Juan");
        rem.setApellidos("Perez");
        rem.setEmail("juan@test.com");

        pe.rodrigo.paqueteservice.dto.response.ClienteInfoResponseDto dest = new pe.rodrigo.paqueteservice.dto.response.ClienteInfoResponseDto();
        dest.setNombres("Ana");
        dest.setApellidos("Lopez");
        dest.setEmail("ana@test.com");

        Paquete mapped = new Paquete();
        mapped.setSucursalOrigen("Lima");
        mapped.setValorDeclarado(100.0);
        Paquete saved = new Paquete();
        saved.setId(UUID.randomUUID());
        saved.setEstado(EstadoPaquete.REGISTRADO);
        saved.setSucursalOrigen("Lima");

        when(clienteClient.buscarPorId(remId)).thenReturn(pe.rodrigo.common.dto.ApiResponse.success("OK", rem));
        when(clienteClient.buscarPorId(destId)).thenReturn(pe.rodrigo.common.dto.ApiResponse.success("OK", dest));
        when(modelMapper.map(dto, Paquete.class)).thenReturn(mapped);
        when(paqueteRepository.save(mapped)).thenReturn(saved);
        when(modelMapper.map(saved, PaqueteResponseDto.class)).thenReturn(new PaqueteResponseDto());

        PaqueteResponseDto res = paqueteService.crearPaquete(dto);

        assertNotNull(res);
        assertEquals(20.0, mapped.getCostoEnvio());
        verify(trackingClient, times(1)).registrarEventoInicial(any());
    }

    @Test
    void buscarPorTexto_RolCliente_FiltraSoloSusPaquetes() {
        UserContext.setRole("CLIENTE");
        UserContext.setEmail("mio@test.com");

        Paquete mio = new Paquete();
        mio.setRemitenteEmail("mio@test.com");
        Paquete ajeno = new Paquete();
        ajeno.setRemitenteEmail("otro@test.com");
        ajeno.setDestinatarioEmail("tercero@test.com");

        when(paqueteRepository.buscarPorTextoParcial("RC-")).thenReturn(java.util.List.of(mio, ajeno));
        when(modelMapper.map(mio, PaqueteResponseDto.class)).thenReturn(new PaqueteResponseDto());

        java.util.List<PaqueteResponseDto> res = paqueteService.buscarPorTexto("RC-");

        assertEquals(1, res.size());
    }

    @Test
    void crearPaquete_RemitenteIgualDestinatario_LanzaIllegalState() {
        UUID mismoId = UUID.randomUUID();
        pe.rodrigo.paqueteservice.dto.request.PaqueteRequestDto dto = new pe.rodrigo.paqueteservice.dto.request.PaqueteRequestDto();
        dto.setRemitenteId(mismoId);
        dto.setDestinatarioId(mismoId);

        assertThrows(IllegalStateException.class, () -> paqueteService.crearPaquete(dto));
        verifyNoInteractions(clienteClient, paqueteRepository, trackingClient);
    }

    @Test
    void crearPaquete_CategoriaInexistente_LanzaEntityNotFound() {
        UUID remId = UUID.randomUUID();
        UUID destId = UUID.randomUUID();
        UUID catInexistente = UUID.randomUUID();
        pe.rodrigo.paqueteservice.dto.request.PaqueteRequestDto dto = new pe.rodrigo.paqueteservice.dto.request.PaqueteRequestDto();
        dto.setRemitenteId(remId);
        dto.setDestinatarioId(destId);
        dto.setPesoKg(2.0);
        dto.setValorDeclarado(100.0);
        dto.setCategoriaIds(java.util.Set.of(catInexistente));

        pe.rodrigo.paqueteservice.dto.response.ClienteInfoResponseDto rem = new pe.rodrigo.paqueteservice.dto.response.ClienteInfoResponseDto();
        rem.setNombres("Juan");
        rem.setApellidos("Perez");
        rem.setEmail("juan@test.com");

        pe.rodrigo.paqueteservice.dto.response.ClienteInfoResponseDto dest = new pe.rodrigo.paqueteservice.dto.response.ClienteInfoResponseDto();
        dest.setNombres("Ana");
        dest.setApellidos("Lopez");
        dest.setEmail("ana@test.com");

        when(clienteClient.buscarPorId(remId)).thenReturn(pe.rodrigo.common.dto.ApiResponse.success("OK", rem));
        when(clienteClient.buscarPorId(destId)).thenReturn(pe.rodrigo.common.dto.ApiResponse.success("OK", dest));
        when(modelMapper.map(dto, Paquete.class)).thenReturn(new Paquete());
        when(categoriaRepository.findAllById(dto.getCategoriaIds())).thenReturn(java.util.List.of());

        assertThrows(pe.rodrigo.common.exception.EntityNotFoundException.class, () -> paqueteService.crearPaquete(dto));
        verify(paqueteRepository, never()).save(any());
        verifyNoInteractions(trackingClient);
    }

    @Test
    void eliminarPaquete_NoExiste_LanzaEntityNotFound() {
        UUID id = UUID.randomUUID();
        when(paqueteRepository.existsById(id)).thenReturn(false);

        assertThrows(pe.rodrigo.common.exception.EntityNotFoundException.class, () -> paqueteService.eliminarPaquete(id));
        verify(paqueteRepository, never()).deleteById(any());
    }
}