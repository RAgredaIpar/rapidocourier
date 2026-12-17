package pe.rodrigo.trackingservice.config;

import feign.RequestInterceptor;
import feign.RequestTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import pe.rodrigo.common.security.UserContext;
import pe.rodrigo.common.security.UserInterceptor;

@Configuration
public class FeignUserContextInterceptor implements RequestInterceptor {

    @Value("${app.internal.gateway-secret:dev-internal-secret}")
    private String gatewaySecret;

    @Override
    public void apply(RequestTemplate template) {
        if (gatewaySecret != null && !gatewaySecret.isBlank()) {
            template.header(UserInterceptor.GATEWAY_SECRET_HEADER, gatewaySecret);
        }
        String email = UserContext.getEmail();
        String role = UserContext.getRole();
        if (email != null) {
            template.header("X-User-Email", email);
        }
        if (role != null) {
            template.header("X-User-Role", role);
        }
    }
}
