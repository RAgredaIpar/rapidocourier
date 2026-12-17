package pe.rodrigo.securityservice.controller;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import pe.rodrigo.common.dto.ApiResponse;
import pe.rodrigo.common.exception.DuplicateResourceException;
import pe.rodrigo.common.exception.ForbiddenException;
import pe.rodrigo.common.security.UserContext;
import pe.rodrigo.securityservice.config.JwtUtils;
import pe.rodrigo.securityservice.dto.request.LoginRequestDto;
import pe.rodrigo.securityservice.dto.request.RegisterRequestDto;
import pe.rodrigo.securityservice.dto.response.AuthResponseDto;
import pe.rodrigo.securityservice.entity.Role;
import pe.rodrigo.securityservice.entity.User;
import pe.rodrigo.securityservice.repository.UserRepository;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthControllerTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtUtils jwtUtils;

    @InjectMocks
    private AuthController authController;

    @BeforeEach
    void setUp() {
        UserContext.setRole("ADMIN");
    }

    @AfterEach
    void tearDown() {
        UserContext.clear();
    }

    @Test
    void register_Admin_Exitoso_Retorna201() {
        RegisterRequestDto dto = new RegisterRequestDto();
        dto.setNombre("Ana");
        dto.setEmail("ana@test.com");
        dto.setPassword("Secret123!");
        dto.setRole(Role.CLIENTE);

        when(userRepository.existsByEmail("ana@test.com")).thenReturn(false);
        when(passwordEncoder.encode("Secret123!")).thenReturn("hashed");

        ResponseEntity<ApiResponse<Void>> response = authController.register(dto);

        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().isSuccess());
        verify(userRepository, times(1)).save(any(User.class));
    }

    @Test
    void register_SinRolAdmin_BloqueaRegistro() {
        UserContext.setRole("CLIENTE");
        RegisterRequestDto dto = new RegisterRequestDto();
        dto.setEmail("attacker@test.com");
        dto.setRole(Role.ADMIN);

        assertThrows(ForbiddenException.class, () -> authController.register(dto));
        verify(userRepository, never()).save(any());

        UserContext.clear();
        assertThrows(ForbiddenException.class, () -> authController.register(dto));
        verify(userRepository, never()).save(any());
    }

    @Test
    void register_EmailDuplicado_LanzaExcepcion() {
        RegisterRequestDto dto = new RegisterRequestDto();
        dto.setEmail("dup@test.com");

        when(userRepository.existsByEmail("dup@test.com")).thenReturn(true);

        assertThrows(DuplicateResourceException.class, () -> authController.register(dto));
        verify(userRepository, never()).save(any());
    }

    @Test
    void login_CredencialesValidas_RetornaToken() {
        LoginRequestDto dto = new LoginRequestDto();
        dto.setEmail("admin@test.com");
        dto.setPassword("Segura123!");

        User user = new User();
        user.setEmail("admin@test.com");
        user.setPassword("hashed");
        user.setRole(Role.ADMIN);

        when(userRepository.findByEmail("admin@test.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("Segura123!", "hashed")).thenReturn(true);
        when(jwtUtils.generateToken("admin@test.com", Role.ADMIN)).thenReturn("jwt-token");

        ResponseEntity<ApiResponse<AuthResponseDto>> response = authController.login(dto);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("jwt-token", response.getBody().getData().getToken());
    }

    @Test
    void login_PasswordInvalido_LanzaBadCredentials() {
        LoginRequestDto dto = new LoginRequestDto();
        dto.setEmail("admin@test.com");
        dto.setPassword("wrong");

        User user = new User();
        user.setEmail("admin@test.com");
        user.setPassword("hashed");

        when(userRepository.findByEmail("admin@test.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("wrong", "hashed")).thenReturn(false);

        assertThrows(BadCredentialsException.class, () -> authController.login(dto));
    }
}
