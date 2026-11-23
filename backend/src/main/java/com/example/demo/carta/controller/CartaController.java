package com.example.demo.carta.controller;

import com.example.demo.carta.dto.CartaResponse;
import com.example.demo.carta.service.CartaService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Carta PÚBLICA (no requiere token): es lo que ven los clientes al elegir un restaurante. */
@RestController
@RequestMapping("/api/restaurantes/{restauranteId}/carta")
@RequiredArgsConstructor
public class CartaController {

    private final CartaService cartaService;

    @GetMapping
    public CartaResponse obtener(@PathVariable Long restauranteId) {
        return cartaService.obtenerCarta(restauranteId);
    }
}
