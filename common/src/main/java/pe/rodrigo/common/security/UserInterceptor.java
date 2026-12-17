package pe.rodrigo.common.security;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.web.servlet.HandlerInterceptor;
import pe.rodrigo.common.exception.ForbiddenException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

public class UserInterceptor implements HandlerInterceptor {

    public static final String GATEWAY_SECRET_HEADER = "X-Gateway-Secret";

    private final String expectedGatewaySecret;

    public UserInterceptor(String expectedGatewaySecret) {
        this.expectedGatewaySecret = expectedGatewaySecret;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        String uri = request.getRequestURI();
        boolean isPublicPath = uri != null && (
                uri.equals("/api/v1/auth/login")
                || uri.startsWith("/actuator/")
                || uri.equals("/error"));

        String providedSecret = request.getHeader(GATEWAY_SECRET_HEADER);
        boolean validSecret = expectedGatewaySecret != null
                && !expectedGatewaySecret.isBlank()
                && providedSecret != null
                && MessageDigest.isEqual(
                        expectedGatewaySecret.getBytes(StandardCharsets.UTF_8),
                        providedSecret.getBytes(StandardCharsets.UTF_8));

        if (!validSecret) {
            if (isPublicPath) {
                return true;
            }
            throw new ForbiddenException("Acceso directo no autorizado. Utilice el API Gateway.");
        }

        String email = request.getHeader("X-User-Email");
        String role = request.getHeader("X-User-Role");

        if (email != null && role != null) {
            UserContext.setEmail(email);
            UserContext.setRole(role);
        }
        return true;
    }

    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response, Object handler, Exception ex) {
        UserContext.clear();
    }
}