import { useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  Bell,
  Briefcase,
  ClipboardList,
  LayoutGrid,
  LogOut,
  Plus,
  User,
  UtensilsCrossed,
} from 'lucide-react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { BrandLogo, HttpErrorView, ThemeToggle } from '@/components';
import { CartaSection } from '@/features/admin/pages/CartaSection';
import { CategoriasSection } from '@/features/admin/pages/CategoriasSection';
import { CuentaSection } from '@/features/admin/pages/CuentaSection';
import { PedidosSection } from '@/features/admin/pages/PedidosSection';
import { ProductoFormSection } from '@/features/admin/pages/ProductoFormSection';
import type { ProductoResponse, SeccionAdmin } from '@/features/admin/types/admin.types';
import { useUsuarioActual } from '@/features/auth';
import { ApiError } from '@/lib/schemas';
import { limpiarToken, obtenerToken } from '@/lib/session';

interface NavItem {
  id: SeccionAdmin;
  path: string;
  label: string;
  icon: ReactNode;
}

const NAV_ITEMS: readonly NavItem[] = [
  { id: 'cuenta', path: '/admin/mi-restaurante', label: 'Mi Cuenta', icon: <Briefcase className="w-4 h-4" /> },
  { id: 'categorias', path: '/admin/categorias', label: 'Gestión de Categorías', icon: <ClipboardList className="w-4 h-4" /> },
  { id: 'carta', path: '/admin/productos', label: 'Carta / Productos', icon: <LayoutGrid className="w-4 h-4" /> },
  { id: 'anadir', path: '/admin/productos/nuevo', label: 'Añadir / Editar Producto', icon: <Plus className="w-4 h-4" /> },
  { id: 'pedidos', path: '/admin/pedidos', label: 'Pedidos Entrantes', icon: <Bell className="w-4 h-4" /> },
];

function resolverSeccion(pathname: string): SeccionAdmin | null {
  if (pathname === '/admin/mi-restaurante') return 'cuenta';
  if (pathname === '/admin/categorias') return 'categorias';
  if (pathname === '/admin/productos') return 'carta';
  if (pathname === '/admin/productos/nuevo' || pathname === '/admin/productos/editar') return 'anadir';
  if (pathname === '/admin/pedidos') return 'pedidos';
  return null;
}

export function AdminPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const tieneToken = Boolean(obtenerToken());
  const { data: usuario, isLoading, isError, error, refetch } = useUsuarioActual();

  const [productoEditar, setProductoEditar] = useState<ProductoResponse | null>(null);

  if (!tieneToken) {
    return <Navigate to="/" replace />;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-surface-alt text-foreground grid place-items-center p-6">
        <div className="text-sm text-muted-foreground">Verificando sesión y permisos...</div>
      </div>
    );
  }

  if (isError) {
    if (error instanceof ApiError && error.status === 401) {
      limpiarToken();
      return <Navigate to="/" replace />;
    }
    const statusCode = error instanceof ApiError ? error.status : 500;
    return (
      <HttpErrorView
        statusCode={statusCode === 400 || statusCode === 403 || statusCode === 404 ? statusCode : 500}
        message={
          statusCode === 403
            ? 'No tienes permisos para acceder al panel de restaurante.'
            : error instanceof Error
              ? error.message
              : undefined
        }
        onRetry={statusCode >= 500 ? () => refetch() : undefined}
      />
    );
  }

  const tieneAccesoAdmin =
    Boolean(usuario) &&
    (usuario!.roles.includes('RESTAURANTE') || usuario!.roles.includes('ADMIN'));

  if (!tieneAccesoAdmin) {
    return (
      <HttpErrorView
        statusCode={403}
        message="Tu cuenta no tiene permisos para acceder al panel de restaurante."
      />
    );
  }

  if (location.pathname === '/admin' || location.pathname === '/admin/') {
    return <Navigate to="/admin/mi-restaurante" replace />;
  }

  const seccion = resolverSeccion(location.pathname);
  if (!seccion) {
    return <HttpErrorView statusCode={404} />;
  }

  const abrirNuevoProducto = () => {
    setProductoEditar(null);
    navigate('/admin/productos/nuevo');
  };

  const abrirEditarProducto = (producto: ProductoResponse) => {
    setProductoEditar(producto);
    navigate('/admin/productos/editar');
  };

  const cerrarSesion = () => {
    limpiarToken();
    queryClient.clear();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-surface-alt text-foreground">
      <header className="bg-card h-16 px-6 flex justify-between items-center border-b border-border sticky top-0 z-50 gap-3">
        <BrandLogo to="/admin/mi-restaurante" compact />

        <div className="flex items-center gap-3">
          <Link
            to="/menu"
            className="text-xs text-primary font-semibold no-underline hover:underline"
          >
            Vista Cliente →
          </Link>
          <ThemeToggle />
          <div className="text-right leading-tight hidden sm:block">
            <strong className="text-sm block">{usuario?.nombre}</strong>
            <span className="text-xs text-muted-foreground">ID: {usuario?.id}</span>
          </div>
          <div
            className="w-9 h-9 rounded-full bg-info-soft text-info-soft-fg grid place-items-center font-bold"
            aria-hidden="true"
          >
            <User className="w-4 h-4" />
          </div>
        </div>
      </header>

      <div className="flex min-h-[calc(100vh-4rem)]">
        <aside className="fixed left-0 top-[58px] z-40 h-[calc(100dvh-58px)] w-[68px] shrink-0 px-2.5 py-4">
          <div className="[background:var(--gradient-sidebar)] rounded-[28px] h-full min-h-0 py-4 flex flex-col items-center justify-between shadow-lg">
            <div className="text-white mb-2" aria-hidden="true">
              <UtensilsCrossed className="w-5 h-5" />
            </div>

            <nav className="flex flex-col gap-2.5 items-center" aria-label="Navegación principal">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  title={item.label}
                  aria-label={item.label}
                  onClick={() =>
                    item.id === 'anadir' ? abrirNuevoProducto() : navigate(item.path)
                  }
                  className={`w-10 h-10 rounded-xl grid place-items-center text-white transition cursor-pointer ${seccion === item.id ? 'bg-white/35 shadow-sm' : 'hover:bg-white/20'
                    }`}
                >
                  {item.icon}
                </button>
              ))}
            </nav>

            <button
              type="button"
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
              onClick={cerrarSesion}
              className="w-10 h-10 rounded-xl grid place-items-center text-white hover:bg-white/20 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </aside>

        <main className="ml-[68px] flex-1 min-w-0 px-4 sm:px-7 pt-5 pb-10">
          {seccion === 'cuenta' && <CuentaSection />}
          {seccion === 'carta' && (
            <CartaSection
              onNuevoProducto={abrirNuevoProducto}
              onEditarProducto={abrirEditarProducto}
            />
          )}
          {seccion === 'anadir' && (
            <ProductoFormSection
              key={productoEditar?.id ?? 'nuevo'}
              productoEditar={productoEditar}
              onVolverACarta={() => navigate('/admin/productos')}
            />
          )}
          {seccion === 'categorias' && <CategoriasSection />}
          {seccion === 'pedidos' && <PedidosSection />}
        </main>
      </div>
    </div>
  );
}
