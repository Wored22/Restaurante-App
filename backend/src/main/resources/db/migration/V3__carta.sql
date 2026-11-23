-- =====================================================================
-- V3__carta.sql  |  MySQL 8
-- Modulo de carta: categoria y producto (las imagenes van en V4).
-- Cambios respecto al diagrama:
--   * categoria.orden pasa a NOT NULL DEFAULT 0
--   * UNIQUE (restaurante_id, nombre) en categoria: no hay dos categorias iguales por restaurante
--   * FK COMPUESTA producto -> categoria (categoria_id, restaurante_id): la BD garantiza
--     que un producto nunca apunte a una categoria de OTRO restaurante
--   * CHECK precio_actual >= 0
-- =====================================================================

CREATE TABLE categoria (
    categoria_id   BIGINT       NOT NULL AUTO_INCREMENT,
    restaurante_id BIGINT       NOT NULL,
    nombre         VARCHAR(100) NOT NULL,
    descripcion    VARCHAR(255) NULL,
    orden          SMALLINT     NOT NULL DEFAULT 0,
    activo         BOOLEAN      NOT NULL DEFAULT TRUE,
    PRIMARY KEY (categoria_id),
    CONSTRAINT fk_categoria_restaurante FOREIGN KEY (restaurante_id) REFERENCES restaurante (restaurante_id),
    CONSTRAINT uq_categoria_restaurante_nombre UNIQUE (restaurante_id, nombre),
    CONSTRAINT uq_categoria_id_restaurante UNIQUE (categoria_id, restaurante_id)   -- necesaria para la FK compuesta
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE producto (
    producto_id    BIGINT        NOT NULL AUTO_INCREMENT,
    restaurante_id BIGINT        NOT NULL,
    categoria_id   BIGINT        NOT NULL,
    nombre         VARCHAR(150)  NOT NULL,
    descripcion    VARCHAR(500)  NULL,
    precio_actual  DECIMAL(10,2) NOT NULL,
    disponible     BOOLEAN       NOT NULL DEFAULT TRUE,
    creado_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    actualizado_at DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (producto_id),
    CONSTRAINT fk_producto_restaurante FOREIGN KEY (restaurante_id) REFERENCES restaurante (restaurante_id),
    CONSTRAINT fk_producto_categoria   FOREIGN KEY (categoria_id, restaurante_id)
        REFERENCES categoria (categoria_id, restaurante_id),
    CONSTRAINT ck_producto_precio CHECK (precio_actual >= 0),
    INDEX idx_producto_restaurante_nombre (restaurante_id, nombre)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Permisos del modulo (solo el rol RESTAURANTE gestiona su carta)
INSERT INTO permiso (codigo, descripcion) VALUES
  ('CARTA_LEER',     'Ver categorias y productos propios'),
  ('CARTA_ESCRIBIR', 'Crear, editar y eliminar categorias y productos propios');

INSERT INTO rol_permiso (rol_id, permiso_id)
SELECT r.rol_id, p.permiso_id
FROM rol r JOIN permiso p ON p.codigo IN ('CARTA_LEER', 'CARTA_ESCRIBIR')
WHERE r.nombre = 'RESTAURANTE';
