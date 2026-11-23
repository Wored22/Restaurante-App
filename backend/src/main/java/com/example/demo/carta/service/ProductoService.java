package com.example.demo.carta.service;

import com.example.demo.carta.dto.ProductoRequest;
import com.example.demo.carta.dto.ProductoResponse;
import com.example.demo.carta.entity.Categoria;
import com.example.demo.carta.entity.Producto;
import com.example.demo.carta.repository.CategoriaRepository;
import com.example.demo.carta.repository.ProductoRepository;
import com.example.demo.comun.dto.PaginaResponse;
import com.example.demo.comun.excepcion.ConflictoException;
import com.example.demo.comun.excepcion.NoEncontradoException;
import com.example.demo.comun.excepcion.PeticionInvalidaException;
import com.example.demo.restaurante.entity.Restaurante;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;

@Service
@RequiredArgsConstructor
public class ProductoService {

    private static final Set<String> CAMPOS_ORDENABLES =
            Set.of("id", "nombre", "precioActual", "creadoAt", "actualizadoAt");

    private final ProductoRepository productoRepository;
    private final CategoriaRepository categoriaRepository;
    private final RestauranteResolver restauranteResolver;

    @Transactional(readOnly = true)
    public PaginaResponse<ProductoResponse> listar(String emailUsuario, Long categoriaId,
                                                   Boolean disponible, String texto, Pageable pageable) {
        validarOrden(pageable);
        Restaurante restaurante = restauranteResolver.deUsuario(emailUsuario);
        String patron = (texto == null || texto.isBlank()) ? null : "%" + texto.trim().toLowerCase() + "%";

        return PaginaResponse.de(
                productoRepository.buscar(restaurante.getId(), categoriaId, disponible, patron, pageable)
                        .map(ProductoResponse::desde));
    }

    @Transactional(readOnly = true)
    public ProductoResponse obtener(String emailUsuario, Long id) {
        return ProductoResponse.desde(buscar(emailUsuario, id));
    }

    @Transactional
    public ProductoResponse crear(String emailUsuario, ProductoRequest request) {
        Restaurante restaurante = restauranteResolver.deUsuario(emailUsuario);
        Categoria categoria = categoriaDelRestaurante(request.categoriaId(), restaurante.getId());

        Producto producto = new Producto();
        producto.setRestaurante(restaurante);
        producto.setCategoria(categoria);
        producto.setNombre(request.nombre().trim());
        producto.setDescripcion(request.descripcion());
        producto.setPrecioActual(request.precioActual());
        producto.setDisponible(request.disponible() == null || request.disponible());
        return ProductoResponse.desde(productoRepository.save(producto));
    }

    @Transactional
    public ProductoResponse actualizar(String emailUsuario, Long id, ProductoRequest request) {
        Producto producto = buscar(emailUsuario, id);
        Long restauranteId = producto.getRestaurante().getId();

        producto.setCategoria(categoriaDelRestaurante(request.categoriaId(), restauranteId));
        producto.setNombre(request.nombre().trim());
        producto.setDescripcion(request.descripcion());
        producto.setPrecioActual(request.precioActual());
        if (request.disponible() != null) {
            producto.setDisponible(request.disponible());
        }
        return ProductoResponse.desde(producto);   // dirty checking: no hace falta save()
    }

    @Transactional
    public ProductoResponse cambiarDisponibilidad(String emailUsuario, Long id, boolean disponible) {
        Producto producto = buscar(emailUsuario, id);
        producto.setDisponible(disponible);
        return ProductoResponse.desde(producto);
    }

    @Transactional
    public void eliminar(String emailUsuario, Long id) {
        Producto producto = buscar(emailUsuario, id);
        try {
            productoRepository.delete(producto);
            productoRepository.flush();   // fuerza el DELETE ahora para poder capturar el error
        } catch (DataIntegrityViolationException e) {
            // Cuando existan pedidos que usen este producto, la BD impedirá borrarlo
            throw new ConflictoException(
                    "No se puede eliminar: el producto está en uso. Márcalo como no disponible");
        }
    }

    // ---------- Internos ----------

    private Producto buscar(String emailUsuario, Long id) {
        Restaurante restaurante = restauranteResolver.deUsuario(emailUsuario);
        return productoRepository.findByIdAndRestauranteId(id, restaurante.getId())
                .orElseThrow(() -> new NoEncontradoException("Producto no encontrado"));
    }

    /** La categoría debe ser del mismo restaurante; si no, el dato enviado es inválido (400). */
    private Categoria categoriaDelRestaurante(Long categoriaId, Long restauranteId) {
        return categoriaRepository.findByIdAndRestauranteId(categoriaId, restauranteId)
                .orElseThrow(() -> new PeticionInvalidaException(
                        "La categoría indicada no existe en tu restaurante"));
    }

    private void validarOrden(Pageable pageable) {
        for (Sort.Order orden : pageable.getSort()) {
            if (!CAMPOS_ORDENABLES.contains(orden.getProperty())) {
                throw new PeticionInvalidaException("No se puede ordenar por '" + orden.getProperty()
                        + "'. Campos permitidos: " + CAMPOS_ORDENABLES);
            }
        }
    }
}
