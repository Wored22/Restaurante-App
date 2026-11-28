# Backend — Restaurante-App

API REST desarrollada en **Java 21** y **Spring Boot 4.1.2** para la gestión del restaurante único, su carta (categorías y productos) y la seguridad basada en JWT.

---

## 1. Stack tecnológico

- **Lenguaje y Framework**: Java 21, Spring Boot `4.1.2`
- **Módulos Spring**: `spring-boot-starter-webmvc`, `spring-boot-starter-data-jpa`, `spring-boot-starter-security`, `spring-boot-starter-validation`
- **Base de datos y migraciones**: MySQL (`mysql-connector-j`) + Flyway (`spring-boot-starter-flyway`, `flyway-mysql`)
- **Autenticación**: JWT (`io.jsonwebtoken:jjwt-*` `0.12.6`) stateless
- **Utilidades**: `springboot3-dotenv` (`5.1.0`), Lombok

---

## 2. Arquitectura por módulos

```text
backend/src/main/java/com/example/demo/
├── carta/                   # Gestión de la carta, categorías y productos
│   ├── controller/          # CartaController, CategoriaController, ProductoController
│   ├── dto/                 # CartaResponse, CategoriaRequest/Response, ProductoRequest/Response, DisponibilidadRequest
│   ├── entity/              # Categoria, Producto
│   ├── repository/          # CategoriaRepository, ProductoRepository
│   └── service/             # CartaService, CategoriaService, ProductoService, RestauranteResolver
├── restaurante/             # Gestión del restaurante
│   ├── controller/          # RestauranteController
│   ├── dto/                 # RestauranteRequest/Response, EstadoRequest
│   ├── entity/              # Restaurante
│   ├── repository/          # RestauranteRepository
│   └── service/             # RestauranteService
├── seguridad/               # Autenticación, autorización RBAC y JWT
│   ├── config/              # SecurityConfig
│   ├── controller/          # AuthController, UsuarioController
│   ├── dto/                 # LoginRequest, RegistroRequest, RegistroRestauranteRequest, AuthResponse, UsuarioResponse
│   ├── entity/              # Usuario, Rol, Permiso
│   ├── jwt/                 # JwtAuthFilter, JwtService
│   ├── repository/          # UsuarioRepository, RolRepository, PermisoRepository
│   └── service/             # AuthService, CustomUserDetailsService, UsuarioService
└── comun/                   # Infraestructura transversal
    ├── dto/                 # PaginaResponse
    ├── excepcion/           # GlobalExceptionHandler, ErrorApi y excepciones de dominio
    └── seed/                # DatosPruebaSeeder
```

### Migraciones Flyway (`src/main/resources/db/migration/`)
- `V1__seguridad.sql`: esquema de usuarios, roles y permisos.
- `V2__restaurante.sql`: tabla de restaurantes.
- `V3__carta.sql`: tablas de categorías y productos.

---

## 3. Endpoints principales

- **Autenticación y usuario**
  - `POST /api/auth/registro` — Registro de cliente
  - `POST /api/auth/registro-restaurante` — Registro de restaurante/administrador
  - `POST /api/auth/login` — Inicio de sesión (retorna JWT)
  - `GET /api/usuarios/me` — Información del usuario autenticado
- **Restaurante**
  - `GET /api/restaurantes/mi-restaurante` — Obtener restaurante del usuario autenticado
  - `PUT /api/restaurantes/mi-restaurante` — Actualizar datos del restaurante
  - `GET /api/restaurantes`, `GET /api/restaurantes/{id}`, `PATCH /api/restaurantes/{id}/estado`
- **Carta pública y administración**
  - `GET /api/restaurantes/{restauranteId}/carta` — Carta pública del restaurante
  - `/api/restaurantes/mi-restaurante/categorias` (`GET`, `GET /{id}`, `POST`, `PUT /{id}`, `PATCH /{id}/estado`, `DELETE /{id}`)
  - `/api/restaurantes/mi-restaurante/productos` (`GET`, `GET /{id}`, `POST`, `PUT /{id}`, `PATCH /{id}/disponibilidad`, `DELETE /{id}`)

---

## 4. Configuración y ejecución

`src/main/resources/application.yml` requiere las siguientes variables de entorno (cargadas vía `.env` o variables del sistema):

| Variable | Descripción | Ejemplo |
|---|---|---|
| `DB_APACHE` | Puerto HTTP del servidor Spring Boot | `8081` |
| `DB_USER` | Usuario de MySQL | `root` |
| `DB_PASSWORD` | Contraseña de MySQL | `tu_password` |
| `JWT_SECRET` | Secreto para firma de tokens JWT | `clave_secreta_segura` |

Base de datos configurada por defecto: `jdbc:mysql://localhost:3306/restaurante_db?serverTimezone=America/Lima` (con `spring.jpa.hibernate.ddl-auto=validate` y perfil activo `local`).

### Comandos

```bash
# Ejecutar en desarrollo
./mvnw spring-boot:run

# Ejecutar pruebas
./mvnw test
```
*(En Windows, usar `mvnw.cmd` en lugar de `./mvnw`)*

---

## 5. Datos de prueba (`DatosPruebaSeeder`)

Cuando el backend arranca con el perfil `local`, `DatosPruebaSeeder` inserta de forma idempotente dos restaurantes (`La Chalaca Criolla` y `Pizzeria Napoli`), sus categorías/productos iniciales y los siguientes usuarios de prueba (todos con contraseña **`Test1234!`**):

| Rol | Correo | Contraseña |
|---|---|---|
| `ADMIN` | `admin@test.com` | `Test1234!` |
| `RESTAURANTE` | `rest1@test.com` / `rest2@test.com` | `Test1234!` |
| `CLIENTE` | `cliente1@test.com` / `cliente2@test.com` | `Test1234!` |
| `REPARTIDOR` | `repartidor@test.com` | `Test1234!` |
