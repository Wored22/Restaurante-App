package com.example.demo.comun.seed;

import com.example.demo.carta.entity.Categoria;
import com.example.demo.carta.entity.Producto;
import com.example.demo.carta.repository.CategoriaRepository;
import com.example.demo.carta.repository.ProductoRepository;
import com.example.demo.restaurante.entity.Restaurante;
import com.example.demo.restaurante.repository.RestauranteRepository;
import com.example.demo.seguridad.entity.Rol;
import com.example.demo.seguridad.entity.Usuario;
import com.example.demo.seguridad.repository.RolRepository;
import com.example.demo.seguridad.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Set;

/**
 * Seeder de datos de prueba para desarrollo local.
 * Se ejecuta automáticamente al arrancar con el perfil "local" (configurado en application.yml)
 * después de que Flyway aplica las migraciones. Es idempotente y atómico.
 */
@Component
@Profile("local")
@RequiredArgsConstructor
@Slf4j
public class DatosPruebaSeeder implements CommandLineRunner {

    private static final String PASSWORD_PRUEBA = "Test1234!";
    private static final String EMAIL_ADMIN = "admin@test.com";

    private final RestauranteRepository restauranteRepository;
    private final UsuarioRepository usuarioRepository;
    private final RolRepository rolRepository;
    private final CategoriaRepository categoriaRepository;
    private final ProductoRepository productoRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        if (usuarioRepository.existsByEmail(EMAIL_ADMIN)) {
            log.info("Datos de prueba ya existen en la BD; se omite el seeder.");
            return;
        }

        log.info("Iniciando carga de datos de prueba (perfil local)...");

        Restaurante chalaca = crearRestaurante("La Chalaca Criolla", "Av. Grau 123, Callao", "014000001");
        Restaurante napoli = crearRestaurante("Pizzeria Napoli", "Calle Los Olivos 456, Lima", "014000002");

        Rol rolAdmin = buscarRol("ADMIN");
        Rol rolRestaurante = buscarRol("RESTAURANTE");
        Rol rolCliente = buscarRol("CLIENTE");
        Rol rolRepartidor = buscarRol("REPARTIDOR");

        String passwordHash = passwordEncoder.encode(PASSWORD_PRUEBA);

        usuarioRepository.saveAll(List.of(
                crearUsuario("Admin Plataforma", EMAIL_ADMIN, passwordHash, "999000001", null, rolAdmin),
                crearUsuario("Dueno Chalaca", "rest1@test.com", passwordHash, "999000002", chalaca, rolRestaurante),
                crearUsuario("Dueno Napoli", "rest2@test.com", passwordHash, "999000003", napoli, rolRestaurante),
                crearUsuario("Cliente Uno", "cliente1@test.com", passwordHash, "999000004", null, rolCliente),
                crearUsuario("Cliente Dos", "cliente2@test.com", passwordHash, "999000005", null, rolCliente),
                crearUsuario("Repartidor Uno", "repartidor@test.com", passwordHash, "999000006", null, rolRepartidor)
        ));

        sembrarCartaChalaca(chalaca);
        sembrarCartaNapoli(napoli);

        log.info("Datos de prueba cargados correctamente. Password de todos los usuarios de prueba: {}", PASSWORD_PRUEBA);
    }

    private void sembrarCartaChalaca(Restaurante chalaca) {
        Categoria entradas = crearCategoria(chalaca, "Entradas", "Para empezar", (short) 1, true);
        Categoria fondo = crearCategoria(chalaca, "Platos de fondo", "Platos criollos", (short) 2, true);
        Categoria bebidas = crearCategoria(chalaca, "Bebidas", "Refrescos y jugos", (short) 3, true);
        Categoria postres = crearCategoria(chalaca, "Postres", "Dulces de la casa", (short) 4, false);

        productoRepository.saveAll(List.of(
                crearProducto(chalaca, entradas, "Ceviche clasico", "Pescado fresco, limon y cebolla", "32.00", true),
                crearProducto(chalaca, entradas, "Papa a la huancaina", "Con salsa de aji amarillo", "18.50", true),
                crearProducto(chalaca, entradas, "Anticuchos", "Brochetas de corazon con papas", "24.00", false),
                crearProducto(chalaca, fondo, "Lomo saltado", "Con arroz y papas fritas", "34.00", true),
                crearProducto(chalaca, fondo, "Aji de gallina", "Cremoso, con arroz", "28.00", true),
                crearProducto(chalaca, fondo, "Arroz con mariscos", "Para una persona", "36.00", true),
                crearProducto(chalaca, bebidas, "Chicha morada", "Jarra 1L", "14.00", true),
                crearProducto(chalaca, bebidas, "Inca Kola 500ml", null, "5.00", true),
                crearProducto(chalaca, postres, "Suspiro limeno", "Clasico", "12.00", true)
        ));
    }

    private void sembrarCartaNapoli(Restaurante napoli) {
        Categoria pizzas = crearCategoria(napoli, "Pizzas", "Masa artesanal", (short) 1, true);
        Categoria pastas = crearCategoria(napoli, "Pastas", "Hechas al dia", (short) 2, true);
        Categoria bebidas = crearCategoria(napoli, "Bebidas", "Gaseosas y vinos", (short) 3, true);

        productoRepository.saveAll(List.of(
                crearProducto(napoli, pizzas, "Margarita", "Tomate, mozzarella y albahaca", "29.90", true),
                crearProducto(napoli, pizzas, "Pepperoni", "Mozzarella y pepperoni", "34.90", true),
                crearProducto(napoli, pizzas, "Cuatro quesos", "Mozzarella, parmesano, gorgonzola, provolone", "39.90", false),
                crearProducto(napoli, pastas, "Fettuccine Alfredo", "Salsa cremosa de queso", "31.00", true),
                crearProducto(napoli, pastas, "Lasagna bolonesa", "Carne y bechamel", "33.00", true),
                crearProducto(napoli, bebidas, "Coca-Cola 500ml", null, "5.00", true),
                crearProducto(napoli, bebidas, "Vino tinto copa", "Casa", "15.00", true)
        ));
    }

    private Restaurante crearRestaurante(String nombre, String direccion, String telefono) {
        Restaurante restaurante = new Restaurante();
        restaurante.setNombre(nombre);
        restaurante.setDireccion(direccion);
        restaurante.setTelefono(telefono);
        restaurante.setActivo(true);
        return restauranteRepository.save(restaurante);
    }

    private Rol buscarRol(String nombre) {
        return rolRepository.findByNombre(nombre)
                .orElseThrow(() -> new IllegalStateException("Rol requerido no encontrado en BD: " + nombre));
    }

    private Usuario crearUsuario(String nombre, String email, String passwordHash,
                                 String telefono, Restaurante restaurante, Rol rol) {
        Usuario usuario = new Usuario();
        usuario.setNombre(nombre);
        usuario.setEmail(email);
        usuario.setPasswordHash(passwordHash);
        usuario.setTelefono(telefono);
        usuario.setActivo(true);
        usuario.setRestaurante(restaurante);
        usuario.setRoles(Set.of(rol));
        return usuario;
    }

    private Categoria crearCategoria(Restaurante restaurante, String nombre, String descripcion,
                                     short orden, boolean activo) {
        Categoria categoria = new Categoria();
        categoria.setRestaurante(restaurante);
        categoria.setNombre(nombre);
        categoria.setDescripcion(descripcion);
        categoria.setOrden(orden);
        categoria.setActivo(activo);
        return categoriaRepository.save(categoria);
    }

    private Producto crearProducto(Restaurante restaurante, Categoria categoria, String nombre,
                                   String descripcion, String precio, boolean disponible) {
        Producto producto = new Producto();
        producto.setRestaurante(restaurante);
        producto.setCategoria(categoria);
        producto.setNombre(nombre);
        producto.setDescripcion(descripcion);
        producto.setPrecioActual(new BigDecimal(precio));
        producto.setDisponible(disponible);
        return producto;
    }
}
