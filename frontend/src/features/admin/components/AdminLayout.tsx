import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LogoSaborSync } from '@/components';
import type { SeccionAdmin } from '@/features/admin/types/admin.types';

interface AdminLayoutProps {
  seccionActiva: SeccionAdmin;
  nombreAdmin: string;
  tid: number;
  onCambiarSeccion: (seccion: SeccionAdmin) => void;
  onNuevoProducto: () => void;
  onCerrarSesion: () => void;
  children: ReactNode;
}

export function AdminLayout({
  seccionActiva,
  nombreAdmin,
  tid,
  onCambiarSeccion,
  onNuevoProducto,
  onCerrarSesion,
  children,
}: AdminLayoutProps) {
  return (
    <div className="admin-shell">
      <header className="topbar">
        <LogoSaborSync to="/admin" compact />

        <div className="admin-badge">
          <Link to="/cliente" className="admin-badge__cliente-link">
            Vista Cliente →
          </Link>
          <div className="admin-meta">
            <strong>{nombreAdmin}</strong>
            <span>TID: {tid}</span>
          </div>
          <div className="admin-avatar" aria-hidden="true">
            👤
          </div>
        </div>
      </header>

      <div className="app-shell">
        <aside className="sidebar">
          <div className="sidebar-rail">
            <div className="sidebar-top-icon" aria-hidden="true">
              🍴
            </div>
            <nav className="sidebar-nav" aria-label="Navegación principal">
              <button
                type="button"
                className={`nav-btn ${seccionActiva === 'cuenta' ? 'activo' : ''}`}
                title="Mi Cuenta"
                aria-label="Mi Cuenta"
                onClick={() => onCambiarSeccion('cuenta')}
              >
                💼
              </button>
              <button
                type="button"
                className={`nav-btn ${seccionActiva === 'categorias' ? 'activo' : ''}`}
                title="Gestión de Categorías"
                aria-label="Gestión de Categorías"
                onClick={() => onCambiarSeccion('categorias')}
              >
                📋
              </button>
              <button
                type="button"
                className={`nav-btn ${seccionActiva === 'carta' ? 'activo' : ''}`}
                title="Carta / Productos"
                aria-label="Carta / Productos"
                onClick={() => onCambiarSeccion('carta')}
              >
                ⊞
              </button>
              <button
                type="button"
                className={`nav-btn ${seccionActiva === 'anadir' ? 'activo' : ''}`}
                title="Añadir / Editar Producto"
                aria-label="Añadir o Editar Producto"
                onClick={onNuevoProducto}
              >
                ➕
              </button>
              <button
                type="button"
                className={`nav-btn ${seccionActiva === 'pedidos' ? 'activo' : ''}`}
                title="Pedidos Entrantes"
                aria-label="Pedidos Entrantes"
                onClick={() => onCambiarSeccion('pedidos')}
              >
                🔔
              </button>
            </nav>
            <button
              type="button"
              className="nav-btn"
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
              onClick={onCerrarSesion}
            >
              ↪
            </button>
          </div>
        </aside>

        <main className="main-content">{children}</main>
      </div>
    </div>
  );
}
