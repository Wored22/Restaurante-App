package com.example.demo.carta.service;

import com.example.demo.carta.dto.CategoriaRequest;
import com.example.demo.carta.dto.CategoriaResponse;
import com.example.demo.carta.entity.Categoria;
import com.example.demo.carta.repository.CategoriaRepository;
import com.example.demo.carta.repository.ProductoRepository;
import com.example.demo.comun.excepcion.ConflictoException;
import com.example.demo.comun.excepcion.NoEncontradoException;
import com.example.demo.restaurante.entity.Restaurante;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoriaService {

    private final CategoriaRepository categoriaRepository;
    private final ProductoRepository productoRepository;
    private final RestauranteResolver restauranteResolver;

    @Transactional(readOnly = true)
    public List<CategoriaResponse> listar(String emailUsuario) {
        Restaurante restaurante = restauranteResolver.deUsuario(emailUsuario);
        return categoriaRepository.findByRestauranteIdOrderByOrdenAscNombreAsc(restaurante.getId())
                .stream().map(CategoriaResponse::desde).toList();
    }

    @Transactional(readOnly = true)
    public CategoriaResponse obtener(String emailUsuario, Long id) {
        return CategoriaResponse.desde(buscar(emailUsuario, id));
    }

    @Transactional
    public CategoriaResponse crear(String emailUsuario, CategoriaRequest request) {
        Restaurante restaurante = restauranteResolver.deUsuario(emailUsuario);
        String nombre = request.nombre().trim();

        if (categoriaRepository.existsByRestauranteIdAndNombreIgnoreCase(restaurante.getId(), nombre)) {
            throw new ConflictoException("Ya tienes una categoría con ese nombre");
        }

        Categoria categoria = new Categoria();
        categoria.setRestaurante(restaurante);
        categoria.setNombre(nombre);
        categoria.setDescripcion(request.descripcion());
        if (request.orden() != null) {
            categoria.setOrden(request.orden());
        }
        return CategoriaResponse.desde(categoriaRepository.save(categoria));
    }

    @Transactional
    public CategoriaResponse actualizar(String emailUsuario, Long id, CategoriaRequest request) {
        Categoria categoria = buscar(emailUsuario, id);
        String nombre = request.nombre().trim();

        if (categoriaRepository.existsByRestauranteIdAndNombreIgnoreCaseAndIdNot(
                categoria.getRestaurante().getId(), nombre, id)) {
            throw new ConflictoException("Ya tienes una categoría con ese nombre");
        }

        categoria.setNombre(nombre);
        categoria.setDescripcion(request.descripcion());
        if (request.orden() != null) {
            categoria.setOrden(request.orden());
        }
        return CategoriaResponse.desde(categoria);   // dirty checking: no hace falta save()
    }

    @Transactional
    public CategoriaResponse cambiarEstado(String emailUsuario, Long id, boolean activo) {
        Categoria categoria = buscar(emailUsuario, id);
        categoria.setActivo(activo);
        return CategoriaResponse.desde(categoria);
    }

    @Transactional
    public void eliminar(String emailUsuario, Long id) {
        Categoria categoria = buscar(emailUsuario, id);
        if (productoRepository.existsByCategoriaId(id)) {
            throw new ConflictoException(
                    "La categoría tiene productos. Muévelos a otra categoría o desactívala en lugar de eliminarla");
        }
        categoriaRepository.delete(categoria);
    }

    // Si la categoría no existe O es de otro restaurante, la respuesta es la misma (404)
    private Categoria buscar(String emailUsuario, Long id) {
        Restaurante restaurante = restauranteResolver.deUsuario(emailUsuario);
        return categoriaRepository.findByIdAndRestauranteId(id, restaurante.getId())
                .orElseThrow(() -> new NoEncontradoException("Categoría no encontrada"));
    }
}
