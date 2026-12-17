package pe.rodrigo.common.security;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import pe.rodrigo.common.exception.ForbiddenException;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class UserInterceptorTest {

    private static final String TEST_SECRET = "test-secret";
    private final UserInterceptor interceptor = new UserInterceptor(TEST_SECRET);

    @AfterEach
    void tearDown() {
        UserContext.clear();
    }

    @Test
    void preHandle_ConCabecerasUsuarioYSecretValido_CargaUserContext() {
        HttpServletRequest request = mock(HttpServletRequest.class);
        HttpServletResponse response = mock(HttpServletResponse.class);
        when(request.getRequestURI()).thenReturn("/api/v1/clientes");
        when(request.getHeader(UserInterceptor.GATEWAY_SECRET_HEADER)).thenReturn(TEST_SECRET);
        when(request.getHeader("X-User-Email")).thenReturn("admin@rapidocourier.pe");
        when(request.getHeader("X-User-Role")).thenReturn("ADMIN");

        boolean allowed = interceptor.preHandle(request, response, new Object());

        assertTrue(allowed);
        assertEquals("admin@rapidocourier.pe", UserContext.getEmail());
        assertEquals("ADMIN", UserContext.getRole());
    }

    @Test
    void preHandle_SinOConGatewaySecretInvalidoEnRutaProtegida_LanzaForbidden() {
        HttpServletRequest request = mock(HttpServletRequest.class);
        HttpServletResponse response = mock(HttpServletResponse.class);
        when(request.getRequestURI()).thenReturn("/api/v1/clientes");
        when(request.getHeader(UserInterceptor.GATEWAY_SECRET_HEADER)).thenReturn("wrong-secret");

        assertThrows(ForbiddenException.class, () -> interceptor.preHandle(request, response, new Object()));
        assertNull(UserContext.getEmail());
        assertNull(UserContext.getRole());
    }

    @Test
    void preHandle_RutaPublicaLoginSinGatewaySecret_PermitePasoSinContexto() {
        HttpServletRequest request = mock(HttpServletRequest.class);
        HttpServletResponse response = mock(HttpServletResponse.class);
        when(request.getRequestURI()).thenReturn("/api/v1/auth/login");

        boolean allowed = interceptor.preHandle(request, response, new Object());

        assertTrue(allowed);
        assertNull(UserContext.getEmail());
        assertNull(UserContext.getRole());
    }

    @Test
    void afterCompletion_LimpiaThreadLocal() {
        UserContext.setEmail("operador@rapidocourier.pe");
        UserContext.setRole("OPERADOR");

        interceptor.afterCompletion(mock(HttpServletRequest.class), mock(HttpServletResponse.class), new Object(), null);

        assertNull(UserContext.getEmail());
        assertNull(UserContext.getRole());
    }
}
