package com.example.demo.carta.dto;

import java.math.BigDecimal;
import java.util.List;

/** Carta pública de un restaurante: solo categorías activas con productos disponibles. */
public record CartaResponse(Long restauranteId, String restaurante, List<CategoriaCarta> categorias) {

    public record CategoriaCarta(Long id, String nombre, String descripcion, List<ProductoCarta> productos) {}

    public record ProductoCarta(Long id, String nombre, String descripcion, BigDecimal precio) {}
}
