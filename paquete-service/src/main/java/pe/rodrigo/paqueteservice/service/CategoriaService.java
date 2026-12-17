package pe.rodrigo.paqueteservice.service;

import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.rodrigo.paqueteservice.dto.response.CategoriaResponseDto;
import pe.rodrigo.paqueteservice.repository.CategoriaRepository;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CategoriaService {

    private final CategoriaRepository categoriaRepository;
    private final ModelMapper modelMapper;

    public List<CategoriaResponseDto> listarTodas() {
        return categoriaRepository.findAll().stream()
                .map(c -> modelMapper.map(c, CategoriaResponseDto.class))
                .collect(Collectors.toList());
    }
}
