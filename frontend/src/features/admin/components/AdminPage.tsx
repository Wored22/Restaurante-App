import { useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Toast } from '@/components';
import { AdminLayout } from '@/features/admin/components/AdminLayout';
import { SeccionCarta } from '@/features/admin/components/SeccionCarta';
import { SeccionCategorias } from '@/features/admin/components/SeccionCategorias';
import { SeccionCuenta } from '@/features/admin/components/SeccionCuenta';
import { SeccionPedidos } from '@/features/admin/components/SeccionPedidos';
import { SeccionProductoForm } from '@/features/admin/components/SeccionProductoForm';
import type { ProductoResponse, SeccionAdmin } from '@/features/admin/types/admin.types';
import { useUsuarioActual } from '@/features/auth';
import { limpiarToken } from '@/lib/session';
import './admin.css';

export function AdminPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: usuario } = useUsuarioActual();

  const [seccion, setSeccion] = useState<SeccionAdmin>('cuenta');
  const [productoEditar, setProductoEditar] = useState<ProductoResponse | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const mostrarToast = (mensaje: string) => {
    setToast(mensaje);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setToast(null), 2400);
  };

  const abrirNuevoProducto = () => {
    setProductoEditar(null);
    setSeccion('anadir');
  };

  const abrirEditarProducto = (producto: ProductoResponse) => {
    setProductoEditar(producto);
    setSeccion('anadir');
  };

  const cerrarSesion = () => {
    limpiarToken();
    queryClient.clear();
    navigate('/');
  };

  return (
    <AdminLayout
      seccionActiva={seccion}
      nombreAdmin={usuario?.nombre ?? 'Admin'}
      tid={usuario?.id ?? 23545}
      onCambiarSeccion={setSeccion}
      onNuevoProducto={abrirNuevoProducto}
      onCerrarSesion={cerrarSesion}
    >
      {seccion === 'cuenta' && <SeccionCuenta onToast={mostrarToast} />}
      {seccion === 'carta' && (
        <SeccionCarta
          onNuevoProducto={abrirNuevoProducto}
          onEditarProducto={abrirEditarProducto}
          onToast={mostrarToast}
        />
      )}
      {seccion === 'anadir' && (
        <SeccionProductoForm
          key={productoEditar?.id ?? 'nuevo'}
          productoEditar={productoEditar}
          onVolverACarta={() => setSeccion('carta')}
          onToast={mostrarToast}
        />
      )}
      {seccion === 'categorias' && <SeccionCategorias onToast={mostrarToast} />}
      {seccion === 'pedidos' && <SeccionPedidos onToast={mostrarToast} />}

      <Toast mensaje={toast} />
    </AdminLayout>
  );
}
