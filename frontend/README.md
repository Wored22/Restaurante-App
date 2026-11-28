# Frontend — Restaurante-App (SaborSync)

Interfaz web SPA para un sistema de gestión de **un único restaurante (single-tenant)**, construida con React, TypeScript, Vite y Tailwind CSS v4.

---

## 1. Alcance y flujos principales

La aplicación identifica al restaurante único mediante la variable `VITE_RESTAURANTE_ID` y ofrece tres flujos principales:

- **Autenticación (`/`)**:
  - Inicio de sesión, registro de clientes, registro de restaurante y recuperación de cuenta (`src/features/auth`).
- **Vista de cliente y carrito digital (`/menu`, redirección desde `/cliente`)**:
  - Visualización de la carta pública del restaurante, filtros por categoría en URL (`?categoria=<id>`), estado del local, carrito interactivo, modal de checkout con método de pago y seguimiento del último pedido (`src/features/cliente`).
- **Panel administrativo (`/admin/*`)**:
  - Protegido por sesión JWT y verificación de rol (`RESTAURANTE` o `ADMIN`), dividido en cinco secciones:
    - **Mi Restaurante** (`/admin/mi-restaurante` — `CuentaSection.tsx`): edición de la información del restaurante.
    - **Categorías** (`/admin/categorias` — `CategoriasSection.tsx`): gestión completa de categorías (crear, editar, activar/desactivar, eliminar).
    - **Menú / Carta** (`/admin/productos` — `CartaSection.tsx`): catálogo de platos, filtros y toggle rápido de disponibilidad.
    - **Productos** (`/admin/productos/nuevo` y `/admin/productos/editar` — `ProductoFormSection.tsx`): alta y edición de productos.
    - **Pedidos** (`/admin/pedidos` — `PedidosSection.tsx`): gestión de pedidos entrantes y cambio de estado.
- **Manejo de errores (`/error/400`, `/error/403`, `/error/404`, `/error/500`, `*`)**:
  - `ErrorBoundary` global y vistas `HttpErrorView`.

---

## 2. Stack tecnológico y dependencias

- **Core**: `react` (`^19.3.1`), `react-dom` (`^19.3.1`), `typescript` (`~6.0.3`), `vite` (`^8.4.0`).
- **Estilos y Tema**: `tailwindcss` (`^4.3.5`) + `@tailwindcss/vite`, con tokens semánticos en `src/styles/global.css` y soporte nativo **Light / Dark mode** (`@custom-variant dark (&:where(.dark, .dark *))`), persistido en `localStorage` (`saborsync_theme`) mediante `src/lib/theme.ts` y el componente `ThemeToggle`.
- **Enrutamiento**: `react-router-dom` (`^7.18.7`) con carga diferida (`React.lazy` + `Suspense`).
- **Estado de servidor**: `@tanstack/react-query` (`^5.108.4`).
- **Validación en runtime**: `zod` (`^4.6.7`) para variables de entorno, respuestas HTTP y datos en `localStorage`.
- **Iconografía**: `lucide-react` (`^1.82.0`).
- **Notificaciones**: `sonner` (`^2.0.8`) configurado globalmente en `App.tsx` (`<Toaster theme={theme} richColors position="bottom-right" />`).

---

## 3. Arquitectura y reglas del proyecto

El proyecto sigue una arquitectura **Feature-First** con alias absoluto `@/*` → `src/*` (definido en `vite.config.ts` y `tsconfig`):

```text
frontend/src/
├── components/              # Todos los componentes UI reutilizables con nombres genéricos
│   ├── Alert.tsx
│   ├── Badge.tsx
│   ├── BrandLogo.tsx
│   ├── Button.tsx
│   ├── Card.tsx
│   ├── DishCard.tsx
│   ├── Dropdown.tsx
│   ├── ErrorBoundary.tsx
│   ├── HttpErrorView.tsx
│   ├── ImageDropzone.tsx
│   ├── Input.tsx
│   ├── Modal.tsx
│   ├── PasswordInput.tsx
│   ├── SectionHeader.tsx
│   ├── Select.tsx
│   ├── StatCard.tsx
│   ├── Textarea.tsx
│   ├── ThemeToggle.tsx
│   └── index.ts             # Barrel público (@/components)
├── features/
│   ├── admin/               # Panel administrativo (api, pages, types, index.ts)
│   ├── auth/                # Autenticación y usuario actual (api, hooks, pages, types, index.ts)
│   └── cliente/             # Carta pública y carrito (api, hooks, pages, types, index.ts)
├── lib/
│   ├── api-client.ts        # Cliente HTTP con inyección de token y manejo de errores
│   ├── env.ts               # Validación Zod de variables de entorno e imágenes de referencia
│   ├── format.ts            # Formateadores (moneda, fechas, etc.)
│   ├── orderService.ts      # Servicio de pedidos con persistencia temporal en localStorage
│   ├── schemas.ts           # Esquemas Zod y ApiError compartidos
│   ├── session.ts           # Gestión de token de sesión
│   ├── theme.ts             # Store reactivo Light/Dark mode
│   └── useOrders.ts         # Hooks de TanStack Query conectados a orderService
├── styles/
│   └── global.css           # Punto único de estilos Tailwind v4 y tokens Light/Dark
├── App.tsx                  # Router principal, QueryClientProvider, Toaster y ErrorBoundary
└── main.tsx                 # Punto de entrada
```

### Convenciones clave
- **Componentes centralizados y genéricos**: Todo componente de interfaz reutilizable reside únicamente en `src/components/` con nombres genéricos (`Button`, `Card`, `Modal`, `Input`, `Select`, `DishCard`, etc.) y se importa desde `@/components`.
- **Estilos unificados en Tailwind**: No existen hojas CSS por componente; toda la apariencia usa utilidades Tailwind y variables semánticas definidas en `src/styles/global.css` (`bg-background`, `text-foreground`, `bg-surface`, `bg-primary`, `border-border`, etc.).
- **Aislamiento entre features**: Las features (`auth`, `cliente`, `admin`) exponen su frontera pública mediante `index.ts` y no importan archivos internos de otras features.

---

## 4. Configuración e instalación (`.env`)

Crea o verifica el archivo `frontend/.env` (puedes copiar `frontend/.env.example`):

```env
# URL base de la API del backend (sin barra final)
VITE_API_BASE_URL=http://localhost:8081/api

# ID del restaurante único gestionado por la aplicación
VITE_RESTAURANTE_ID=1
```

`src/lib/env.ts` valida ambas variables al iniciar mediante **Zod**:
- `VITE_API_BASE_URL`: URL válida (por defecto `http://localhost:8081/api` si falta o es inválida).
- `VITE_RESTAURANTE_ID`: entero positivo (por defecto `1`).

### Comandos de desarrollo

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo (Vite HMR)
npm run dev

# Verificar tipos y compilar para producción
npm run build

# Ejecutar ESLint
npm run lint

# Previsualizar build de producción
npm run preview
```

---

## 5. Credenciales de prueba para iniciar sesión

Con el backend ejecutándose en perfil `local`, puedes iniciar sesión en `/` con cualquiera de los usuarios sembrados por `DatosPruebaSeeder` (contraseña común: **`Test1234!`**):

| Rol | Correo | Contraseña | Ruta tras login |
|---|---|---|---|
| `CLIENTE` | `cliente1@test.com` / `cliente2@test.com` | `Test1234!` | `/menu` |
| `RESTAURANTE` | `rest1@test.com` (La Chalaca Criolla) | `Test1234!` | `/admin/mi-restaurante` |
| `RESTAURANTE` | `rest2@test.com` (Pizzeria Napoli) | `Test1234!` | `/admin/mi-restaurante` |
| `ADMIN` | `admin@test.com` | `Test1234!` | `/admin/mi-restaurante` |

También puedes crear una cuenta nueva desde **"Crea una aquí"** en `/` o navegar directamente a `/menu`.

---

## 6. Persistencia temporal de pedidos en `localStorage`

Mientras los pedidos no se persistan en el backend, `src/lib/orderService.ts` y `src/lib/useOrders.ts` simulan el flujo completo de órdenes en el navegador:

1. **Almacenamiento**: Los pedidos se guardan en `localStorage` bajo la clave `saborsync_orders` como un arreglo JSON validado con `ordersListSchema` (Zod).
2. **Estructura de pedido (`Order`)**: `id` (autoincremental desde `101`), `cliente`, `metodoPago`, `items` (`id`, `nombre`, `precio`, `cantidad`), `total`, `estado` (`'Pendiente' | 'En preparación' | 'Listo' | 'Entregado' | 'Cancelado'`) y `creadoAt` (ISO string).
3. **Sincronización en vivo**:
   - Al crear o actualizar un pedido, `orderService` dispara el `CustomEvent` `'saborsync:orders-updated'` en `window`.
   - `useOrdersQuery()` se suscribe tanto a `'saborsync:orders-updated'` (misma pestaña) como al evento nativo `'storage'` (otras pestañas del navegador) para invalidar `['orders']` en TanStack Query automáticamente.
