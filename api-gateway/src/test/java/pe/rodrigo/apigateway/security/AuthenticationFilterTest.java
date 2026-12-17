package pe.rodrigo.apigateway.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.mock.http.server.reactive.MockServerHttpRequest;
import org.springframework.mock.web.server.MockServerWebExchange;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthenticationFilterTest {

    @Mock
    private JwtUtils jwtUtils;

    @Mock
    private GatewayFilterChain chain;

    private AuthenticationFilter filter;

    @BeforeEach
    void setUp() {
        filter = new AuthenticationFilter(jwtUtils, "test-secret");
    }

    @Test
    void filter_RutaLogin_LimpiaCabecerasSpoofeadasYPermitePaso() {
        MockServerHttpRequest request = MockServerHttpRequest.post("/api/v1/auth/login")
                .header("X-User-Role", "ADMIN")
                .header("X-User-Email", "attacker@evil.com")
                .header(AuthenticationFilter.GATEWAY_SECRET_HEADER, "spoofed-secret")
                .build();
        MockServerWebExchange exchange = MockServerWebExchange.from(request);
        when(chain.filter(any(ServerWebExchange.class))).thenAnswer(inv -> {
            ServerWebExchange next = inv.getArgument(0);
            assertNull(next.getRequest().getHeaders().getFirst("X-User-Role"));
            assertNull(next.getRequest().getHeaders().getFirst("X-User-Email"));
            assertNull(next.getRequest().getHeaders().getFirst(AuthenticationFilter.GATEWAY_SECRET_HEADER));
            return Mono.empty();
        });

        filter.filter(exchange, chain).block();

        verify(chain, times(1)).filter(any(ServerWebExchange.class));
        verifyNoInteractions(jwtUtils);
    }

    @Test
    void filter_RutaRegisterSinToken_Retorna401ConMensajeJson() {
        MockServerHttpRequest request = MockServerHttpRequest.post("/api/v1/auth/register").build();
        MockServerWebExchange exchange = MockServerWebExchange.from(request);

        filter.filter(exchange, chain).block();

        assertEquals(HttpStatus.UNAUTHORIZED, exchange.getResponse().getStatusCode());
        assertEquals(MediaType.APPLICATION_JSON, exchange.getResponse().getHeaders().getContentType());
        String body = exchange.getResponse().getBodyAsString().block();
        assertNotNull(body);
        assertTrue(body.contains("Falta cabecera de autorización"));
        verify(chain, never()).filter(any());
    }

    @Test
    void filter_TokenInvalido_Retorna401ConMensajeJson() {
        MockServerHttpRequest request = MockServerHttpRequest.get("/api/v1/paquetes")
                .header(HttpHeaders.AUTHORIZATION, "Bearer invalid-token")
                .build();
        MockServerWebExchange exchange = MockServerWebExchange.from(request);
        doThrow(new JwtException("invalid")).when(jwtUtils).validateToken("invalid-token");

        filter.filter(exchange, chain).block();

        assertEquals(HttpStatus.UNAUTHORIZED, exchange.getResponse().getStatusCode());
        String body = exchange.getResponse().getBodyAsString().block();
        assertNotNull(body);
        assertTrue(body.contains("Token expirado o inválido"));
        verify(chain, never()).filter(any());
    }

    @Test
    void filter_TokenValido_SobrescribeCabecerasUsuario() {
        MockServerHttpRequest request = MockServerHttpRequest.get("/api/v1/paquetes")
                .header(HttpHeaders.AUTHORIZATION, "Bearer valid-token")
                .header("X-User-Role", "CLIENTE")
                .build();
        MockServerWebExchange exchange = MockServerWebExchange.from(request);

        Claims claims = mock(Claims.class);
        when(claims.getSubject()).thenReturn("admin@test.com");
        when(claims.get("role", String.class)).thenReturn("ADMIN");
        when(jwtUtils.getClaims("valid-token")).thenReturn(claims);
        when(chain.filter(any(ServerWebExchange.class))).thenAnswer(inv -> {
            ServerWebExchange mutated = inv.getArgument(0);
            assertEquals("admin@test.com", mutated.getRequest().getHeaders().getFirst("X-User-Email"));
            assertEquals("ADMIN", mutated.getRequest().getHeaders().getFirst("X-User-Role"));
            assertEquals("test-secret", mutated.getRequest().getHeaders().getFirst(AuthenticationFilter.GATEWAY_SECRET_HEADER));
            return Mono.empty();
        });

        filter.filter(exchange, chain).block();

        verify(jwtUtils, times(1)).validateToken("valid-token");
        verify(chain, times(1)).filter(any(ServerWebExchange.class));
    }
}
