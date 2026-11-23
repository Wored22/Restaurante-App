package com.example.demo.carta.repository;

import com.example.demo.carta.entity.Producto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ProductoRepository extends JpaRepository<Producto, Long> {

    /** Listado del dueño con filtros opcionales (un parámetro null significa "no filtrar"). */
    @EntityGraph(attributePaths = {"categoria"})
    @Query("""
            SELECT p FROM Producto p
            WHERE p.restaurante.id = :restauranteId
              AND (:categoriaId IS NULL OR p.categoria.id = :categoriaId)
              AND (:disponible IS NULL OR p.disponible = :disponible)
              AND (:patron IS NULL OR LOWER(p.nombre) LIKE :patron)
            """)
    Page<Producto> buscar(@Param("restauranteId") Long restauranteId,
                          @Param("categoriaId") Long categoriaId,
                          @Param("disponible") Boolean disponible,
                          @Param("patron") String patron,
                          Pageable pageable);

    @EntityGraph(attributePaths = {"categoria"})
    Optional<Producto> findByIdAndRestauranteId(Long id, Long restauranteId);

    boolean existsByCategoriaId(Long categoriaId);

    /** Para la carta pública: solo productos disponibles de categorías activas. */
    @Query("""
            SELECT p FROM Producto p JOIN FETCH p.categoria c
            WHERE p.restaurante.id = :restauranteId
              AND p.disponible = true
              AND c.activo = true
            ORDER BY p.nombre
            """)
    List<Producto> disponiblesParaCarta(@Param("restauranteId") Long restauranteId);
}
