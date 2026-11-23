package com.example.demo.carta.controller;

import com.example.demo.carta.dto.DisponibilidadRequest;
import com.example.demo.carta.dto.ProductoRequest;
import com.example.demo.carta.dto.ProductoResponse;
import com.example.demo.carta.service.ProductoService;
import com.example.demo.comun.dto.PaginaResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

/** Productos de la carta del restaurante del usuario autenticado. */
@RestController
@RequestMapping("/api/restaurantes/mi-restaurante/productos")
@RequiredArgsConstructor
public class ProductoController {

    private final ProductoService productoService;

    @GetMapping
    @PreAuthorize("hasAuthority('CARTA_LEER')")
    public PaginaResponse<ProductoResponse> listar(
            Authentication authentication,
            @RequestParam(required = false) Long categoriaId,
            @RequestParam(required = false) Boolean disponible,
            @RequestParam(required = false, name = "q") String texto,
            @PageableDefault(size = 10, sort = "nombre") Pageable pageable) {
        return productoService.listar(authentication.getName(), categoriaId, disponible, texto, pageable);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('CARTA_LEER')")
    public ProductoResponse obtener(Authentication authentication, @PathVariable Long id) {
        return productoService.obtener(authentication.getName(), id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAuthority('CARTA_ESCRIBIR')")
    public ProductoResponse crear(Authentication authentication, @Valid @RequestBody ProductoRequest request) {
        return productoService.crear(authentication.getName(), request);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('CARTA_ESCRIBIR')")
    public ProductoResponse actualizar(Authentication authentication, @PathVariable Long id,
                                       @Valid @RequestBody ProductoRequest request) {
        return productoService.actualizar(authentication.getName(), id, request);
    }

    @PatchMapping("/{id}/disponibilidad")
    @PreAuthorize("hasAuthority('CARTA_ESCRIBIR')")
    public ProductoResponse cambiarDisponibilidad(Authentication authentication, @PathVariable Long id,
                                                  @Valid @RequestBody DisponibilidadRequest request) {
        return productoService.cambiarDisponibilidad(authentication.getName(), id, request.disponible());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAuthority('CARTA_ESCRIBIR')")
    public void eliminar(Authentication authentication, @PathVariable Long id) {
        productoService.eliminar(authentication.getName(), id);
    }
}
