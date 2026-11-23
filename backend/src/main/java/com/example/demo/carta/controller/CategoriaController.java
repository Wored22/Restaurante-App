package com.example.demo.carta.controller;

import com.example.demo.carta.dto.CategoriaRequest;
import com.example.demo.carta.dto.CategoriaResponse;
import com.example.demo.carta.service.CategoriaService;
import com.example.demo.restaurante.dto.EstadoRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Categorías de la carta del restaurante del usuario autenticado. */
@RestController
@RequestMapping("/api/restaurantes/mi-restaurante/categorias")
@RequiredArgsConstructor
public class CategoriaController {

    private final CategoriaService categoriaService;

    @GetMapping
    @PreAuthorize("hasAuthority('CARTA_LEER')")
    public List<CategoriaResponse> listar(Authentication authentication) {
        return categoriaService.listar(authentication.getName());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('CARTA_LEER')")
    public CategoriaResponse obtener(Authentication authentication, @PathVariable Long id) {
        return categoriaService.obtener(authentication.getName(), id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAuthority('CARTA_ESCRIBIR')")
    public CategoriaResponse crear(Authentication authentication, @Valid @RequestBody CategoriaRequest request) {
        return categoriaService.crear(authentication.getName(), request);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('CARTA_ESCRIBIR')")
    public CategoriaResponse actualizar(Authentication authentication, @PathVariable Long id,
                                        @Valid @RequestBody CategoriaRequest request) {
        return categoriaService.actualizar(authentication.getName(), id, request);
    }

    @PatchMapping("/{id}/estado")
    @PreAuthorize("hasAuthority('CARTA_ESCRIBIR')")
    public CategoriaResponse cambiarEstado(Authentication authentication, @PathVariable Long id,
                                           @Valid @RequestBody EstadoRequest request) {
        return categoriaService.cambiarEstado(authentication.getName(), id, request.activo());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAuthority('CARTA_ESCRIBIR')")
    public void eliminar(Authentication authentication, @PathVariable Long id) {
        categoriaService.eliminar(authentication.getName(), id);
    }
}
