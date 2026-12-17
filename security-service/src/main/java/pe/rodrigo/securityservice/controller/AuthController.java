package pe.rodrigo.securityservice.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import pe.rodrigo.common.dto.ApiResponse;
import pe.rodrigo.common.exception.DuplicateResourceException;
import pe.rodrigo.common.exception.ForbiddenException;
import pe.rodrigo.common.security.UserContext;
import pe.rodrigo.securityservice.config.JwtUtils;
import pe.rodrigo.securityservice.dto.request.LoginRequestDto;
import pe.rodrigo.securityservice.dto.request.RegisterRequestDto;
import pe.rodrigo.securityservice.dto.response.AuthResponseDto;
import pe.rodrigo.securityservice.entity.User;
import pe.rodrigo.securityservice.repository.UserRepository;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;

    @Transactional
    @PostMapping("/register")
    public ResponseEntity<ApiResponse<Void>> register(@Valid @RequestBody RegisterRequestDto request) {
        if (!"ADMIN".equals(UserContext.getRole())) {
            throw new ForbiddenException("Acceso denegado: Solo el administrador puede registrar usuarios.");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("El correo ya está registrado: " + request.getEmail());
        }

        User user = new User();
        user.setNombre(request.getNombre());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(request.getRole());

        userRepository.save(user);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Usuario registrado exitosamente", null));
    }

    @Transactional(readOnly = true)
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponseDto>> login(@Valid @RequestBody LoginRequestDto request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BadCredentialsException("Credenciales inválidas"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new BadCredentialsException("Credenciales inválidas");
        }

        String token = jwtUtils.generateToken(user.getEmail(), user.getRole());

        return ResponseEntity.ok(ApiResponse.success("Login exitoso", new AuthResponseDto(token)));
    }
}