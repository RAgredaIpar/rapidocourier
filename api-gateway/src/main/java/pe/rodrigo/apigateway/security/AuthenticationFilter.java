package pe.rodrigo.apigateway.security;

import io.jsonwebtoken.Claims;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.core.io.buffer.DataBuffer;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.nio.charset.StandardCharsets;

@Slf4j
@Component
public class AuthenticationFilter implements GlobalFilter, Ordered {

    public static final String GATEWAY_SECRET_HEADER = "X-Gateway-Secret";

    private final JwtUtils jwtUtils;
    private final String gatewaySecret;

    public AuthenticationFilter(
            JwtUtils jwtUtils,
            @Value("${app.internal.gateway-secret:dev-internal-secret}") String gatewaySecret) {
        this.jwtUtils = jwtUtils;
        this.gatewaySecret = gatewaySecret;
    }

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        ServerHttpRequest sanitizedRequest = exchange.getRequest().mutate()
                .headers(headers -> {
                    headers.remove("X-User-Email");
                    headers.remove("X-User-Role");
                    headers.remove(GATEWAY_SECRET_HEADER);
                })
                .build();
        ServerWebExchange sanitizedExchange = exchange.mutate().request(sanitizedRequest).build();
        String path = sanitizedRequest.getURI().getPath();

        if (path.equals("/api/v1/auth/login")) {
            return chain.filter(sanitizedExchange);
        }

        if (!sanitizedRequest.getHeaders().containsKey(HttpHeaders.AUTHORIZATION)) {
            return onError(sanitizedExchange, "Falta cabecera de autorización", HttpStatus.UNAUTHORIZED);
        }

        String authHeader = sanitizedRequest.getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return onError(sanitizedExchange, "Formato de token inválido", HttpStatus.UNAUTHORIZED);
        }

        String token = authHeader.substring(7);

        try {
            jwtUtils.validateToken(token);

            Claims claims = jwtUtils.getClaims(token);
            String email = claims.getSubject();
            String role = claims.get("role", String.class);

            ServerHttpRequest modifiedRequest = sanitizedRequest.mutate()
                    .header("X-User-Email", email)
                    .header("X-User-Role", role)
                    .header(GATEWAY_SECRET_HEADER, gatewaySecret)
                    .build();

            return chain.filter(sanitizedExchange.mutate().request(modifiedRequest).build());

        } catch (Exception e) {
            return onError(sanitizedExchange, "Token expirado o inválido", HttpStatus.UNAUTHORIZED);
        }
    }

    private Mono<Void> onError(ServerWebExchange exchange, String err, HttpStatus httpStatus) {
        log.warn("Autenticación rechazada en {}: {}", exchange.getRequest().getURI().getPath(), err);
        ServerHttpResponse response = exchange.getResponse();
        response.setStatusCode(httpStatus);
        response.getHeaders().setContentType(MediaType.APPLICATION_JSON);
        String safeMsg = err.replace("\"", "\\\"");
        String json = "{\"success\":false,\"message\":\"" + safeMsg + "\",\"data\":null}";
        DataBuffer buffer = response.bufferFactory().wrap(json.getBytes(StandardCharsets.UTF_8));
        return response.writeWith(Mono.just(buffer));
    }

    @Override
    public int getOrder() {
        return -1;
    }
}
