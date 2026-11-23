package com.example.demo.carta.service;

import com.example.demo.comun.excepcion.NoEncontradoException;
import com.example.demo.restaurante.entity.Restaurante;
import com.example.demo.seguridad.entity.Usuario;
import com.example.demo.seguridad.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Obtiene el restaurante del USUARIO AUTENTICADO. El restaurante nunca se toma de la URL ni del body:
 * así un dueño solo puede trabajar sobre su propia carta.
 */
@Component
@RequiredArgsConstructor
public class RestauranteResolver {

    private final UsuarioRepository usuarioRepository;

    @Transactional(readOnly = true)
    public Restaurante deUsuario(String email) {
        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new NoEncontradoException("Usuario no encontrado"));
        if (usuario.getRestaurante() == null) {
            throw new NoEncontradoException("Tu usuario no tiene un restaurante asociado");
        }
        return usuario.getRestaurante();
    }
}
