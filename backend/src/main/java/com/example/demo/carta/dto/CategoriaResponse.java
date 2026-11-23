package com.example.demo.carta.dto;

import com.example.demo.carta.entity.Categoria;

public record CategoriaResponse(Long id, String nombre, String descripcion, short orden, boolean activo) {

    public static CategoriaResponse desde(Categoria c) {
        return new CategoriaResponse(c.getId(), c.getNombre(), c.getDescripcion(), c.getOrden(), c.isActivo());
    }
}
