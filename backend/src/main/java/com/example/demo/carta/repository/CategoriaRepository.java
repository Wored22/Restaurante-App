package com.example.demo.carta.repository;

import com.example.demo.carta.entity.Categoria;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CategoriaRepository extends JpaRepository<Categoria, Long> {

    List<Categoria> findByRestauranteIdOrderByOrdenAscNombreAsc(Long restauranteId);

    List<Categoria> findByRestauranteIdAndActivoTrueOrderByOrdenAscNombreAsc(Long restauranteId);

    // Buscar SIEMPRE por id + restaurante: así un dueño nunca alcanza datos de otro
    Optional<Categoria> findByIdAndRestauranteId(Long id, Long restauranteId);

    boolean existsByRestauranteIdAndNombreIgnoreCase(Long restauranteId, String nombre);

    boolean existsByRestauranteIdAndNombreIgnoreCaseAndIdNot(Long restauranteId, String nombre, Long id);
}
