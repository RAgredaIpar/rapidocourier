package pe.rodrigo.common.exception;

import jakarta.servlet.http.HttpServletRequest;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import pe.rodrigo.common.dto.ApiResponse;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class GlobalExceptionHandlerTest {

    private final GlobalExceptionHandler handler = new GlobalExceptionHandler();

    @Test
    void handleForbidden_Retorna403() {
        HttpServletRequest req = mock(HttpServletRequest.class);
        when(req.getRequestURI()).thenReturn("/api/v1/clientes");

        ResponseEntity<ApiResponse<Void>> res = handler.handleForbidden(new ForbiddenException("Acceso denegado"), req);

        assertEquals(HttpStatus.FORBIDDEN, res.getStatusCode());
        assertNotNull(res.getBody());
        assertFalse(res.getBody().isSuccess());
        assertEquals("Acceso denegado", res.getBody().getMessage());
    }

    @Test
    void handleTypeMismatch_Retorna400() {
        HttpServletRequest req = mock(HttpServletRequest.class);
        when(req.getRequestURI()).thenReturn("/api/v1/paquetes/123/estado");
        MethodArgumentTypeMismatchException ex = mock(MethodArgumentTypeMismatchException.class);
        when(ex.getName()).thenReturn("estado");

        ResponseEntity<ApiResponse<Void>> res = handler.handleTypeMismatch(ex, req);

        assertEquals(HttpStatus.BAD_REQUEST, res.getStatusCode());
        assertNotNull(res.getBody());
        assertEquals("Parámetro inválido: estado", res.getBody().getMessage());
    }

    @Test
    void handleUnreadableMessage_Retorna400() {
        HttpServletRequest req = mock(HttpServletRequest.class);
        HttpMessageNotReadableException ex = mock(HttpMessageNotReadableException.class);
        ResponseEntity<ApiResponse<Void>> res = handler.handleUnreadableMessage(ex, req);
        assertEquals(HttpStatus.BAD_REQUEST, res.getStatusCode());
    }

    @Test
    void handleNotFound_Retorna404() {
        HttpServletRequest req = mock(HttpServletRequest.class);
        ResponseEntity<ApiResponse<Void>> res = handler.handleNotFound(new EntityNotFoundException("No encontrado"), req);
        assertEquals(HttpStatus.NOT_FOUND, res.getStatusCode());
    }

    @Test
    void handleConflict_Retorna409() {
        HttpServletRequest req = mock(HttpServletRequest.class);
        ResponseEntity<ApiResponse<Void>> res = handler.handleConflict(new DuplicateResourceException("Duplicado"), req);
        assertEquals(HttpStatus.CONFLICT, res.getStatusCode());
    }

    @Test
    void handleExternalService_Retorna502() {
        HttpServletRequest req = mock(HttpServletRequest.class);
        ResponseEntity<ApiResponse<Void>> res = handler.handleExternalService(new ExternalServiceException("Fallo externo"), req);
        assertEquals(HttpStatus.BAD_GATEWAY, res.getStatusCode());
    }

    @Test
    void handleUnexpected_Retorna500() {
        HttpServletRequest req = mock(HttpServletRequest.class);
        ResponseEntity<ApiResponse<Void>> res = handler.handleUnexpected(new RuntimeException("Boom"), req);
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, res.getStatusCode());
    }
}
