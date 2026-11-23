package com.example.demo.carta.dto;

import com.example.demo.carta.entity.Producto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ProductoResponse(
        Long id,
        Long categoriaId,
        String categoriaNombre,
        String nombre,
        String descripcion,
        BigDecimal precioActual,
        boolean disponible,
        LocalDateTime creadoAt,
        LocalDateTime actualizadoAt
) {
    public static ProductoResponse desde(Producto p) {
        return new ProductoResponse(
                p.getId(), p.getCategoria().getId(), p.getCategoria().getNombre(),
                p.getNombre(), p.getDescripcion(), p.getPrecioActual(), p.isDisponible(),
                p.getCreadoAt(), p.getActualizadoAt());
    }
}
