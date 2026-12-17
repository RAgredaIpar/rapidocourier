package pe.rodrigo.paqueteservice.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import pe.rodrigo.common.dto.ApiResponse;
import pe.rodrigo.paqueteservice.dto.response.CategoriaResponseDto;
import pe.rodrigo.paqueteservice.service.CategoriaService;

import java.util.List;

@RestController
@RequestMapping("/api/v1/categorias")
@RequiredArgsConstructor
public class CategoriaController {

    private final CategoriaService categoriaService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<CategoriaResponseDto>>> listar() {
        List<CategoriaResponseDto> data = categoriaService.listarTodas();
        return ResponseEntity.ok(ApiResponse.success("Categorías obtenidas", data));
    }
}
