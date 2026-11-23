package com.example.demo.carta.service;

import com.example.demo.carta.dto.CartaResponse;
import com.example.demo.carta.dto.CartaResponse.CategoriaCarta;
import com.example.demo.carta.dto.CartaResponse.ProductoCarta;
import com.example.demo.carta.entity.Producto;
import com.example.demo.carta.repository.CategoriaRepository;
import com.example.demo.carta.repository.ProductoRepository;
import com.example.demo.comun.excepcion.NoEncontradoException;
import com.example.demo.restaurante.entity.Restaurante;
import com.example.demo.restaurante.repository.RestauranteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CartaService {

    private final RestauranteRepository restauranteRepository;
    private final CategoriaRepository categoriaRepository;
    private final ProductoRepository productoRepository;

    /** Carta que ve el público: restaurante activo, categorías activas, productos disponibles. */
    @Transactional(readOnly = true)
    public CartaResponse obtenerCarta(Long restauranteId) {
        Restaurante restaurante = restauranteRepository.findById(restauranteId)
                .filter(Restaurante::isActivo)
                .orElseThrow(() -> new NoEncontradoException("Restaurante no encontrado"));

        Map<Long, List<ProductoCarta>> productosPorCategoria = productoRepository
                .disponiblesParaCarta(restauranteId).stream()
                .collect(Collectors.groupingBy(
                        p -> p.getCategoria().getId(),
                        Collectors.mapping(this::aProductoCarta, Collectors.toList())));

        List<CategoriaCarta> categorias = categoriaRepository
                .findByRestauranteIdAndActivoTrueOrderByOrdenAscNombreAsc(restauranteId).stream()
                .map(c -> new CategoriaCarta(c.getId(), c.getNombre(), c.getDescripcion(),
                        productosPorCategoria.getOrDefault(c.getId(), List.of())))
                .filter(c -> !c.productos().isEmpty())     // no se muestran categorías vacías
                .toList();

        return new CartaResponse(restaurante.getId(), restaurante.getNombre(), categorias);
    }

    private ProductoCarta aProductoCarta(Producto p) {
        return new ProductoCarta(p.getId(), p.getNombre(), p.getDescripcion(), p.getPrecioActual());
    }
}
