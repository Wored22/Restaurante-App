import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { LogoSaborSync, Toast } from '@/components';
import { ModalCarrito } from '@/features/cliente/components/ModalCarrito';
import { useCartaPublica } from '@/features/cliente/hooks/useCartaCliente';
import type { ProductoCarta } from '@/features/cliente/types/carta.types';
import { IMAGENES_REFERENCIA } from '@/lib/env';
import { formatearMoneda } from '@/lib/format';
import {
  registrarPedidoSesion,
  usePedidosSesion,
  type ItemPedido,
} from '@/lib/pedidos-store';
import './cliente.css';

export function ClientePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const restauranteIdParam = Number(searchParams.get('restauranteId'));
  const restauranteId =
    Number.isFinite(restauranteIdParam) && restauranteIdParam > 0 ? restauranteIdParam : 1;
  const categoriaFiltro = searchParams.get('categoria') ?? 'todos';

  const { data: carta, isLoading, isError } = useCartaPublica(restauranteId);
  const pedidos = usePedidosSesion();
  const [carrito, setCarrito] = useState<ItemPedido[]>([]);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);

  const cantidadTotal = carrito.reduce((acc, item) => acc + item.cantidad, 0);
  const ultimoPedido = pedidos[0] ?? null;

  const setFiltroCategoria = (valor: string) => {
    const next = new URLSearchParams(searchParams);
    if (valor === 'todos') {
      next.delete('categoria');
    } else {
      next.set('categoria', valor);
    }
    setSearchParams(next, { replace: true });
  };

  const agregarAlCarrito = (producto: ProductoCarta) => {
    setCarrito((prev) => {
      const existente = prev.find((item) => item.id === producto.id);
      if (existente) {
        return prev.map((item) =>
          item.id === producto.id ? { ...item, cantidad: item.cantidad + 1 } : item,
        );
      }
      return [
        ...prev,
        { id: producto.id, nombre: producto.nombre, precio: producto.precio, cantidad: 1 },
      ];
    });
  };

  const confirmarPedido = (nombreCliente: string, metodoPago: string) => {
    const nuevo = registrarPedidoSesion(nombreCliente, metodoPago, carrito);
    setCarrito([]);
    setModalAbierto(false);
    setAviso(`¡Pago con ${nuevo.metodoPago} simulado con éxito! Pedido #${nuevo.id} enviado.`);
    window.setTimeout(() => setAviso(null), 3200);
  };

  const productosVisibles = (carta?.categorias ?? [])
    .filter((cat) => categoriaFiltro === 'todos' || String(cat.id) === categoriaFiltro)
    .flatMap((cat) => cat.productos);

  return (
    <div className="cliente-shell">
      <header className="topbar-cliente">
        <LogoSaborSync to="/cliente" compact />

        <div className="topbar-cliente__actions">
          <button
            type="button"
            className="btn-gradiente-cliente"
            onClick={() => setModalAbierto(true)}
          >
            🛒 Carrito (<span>{cantidadTotal}</span>)
          </button>
          <Link to="/" className="btn-link-nav">
            Acceso / Admin
          </Link>
        </div>
      </header>

      <main className="contenedor-cliente">
        <section className="banner-rest">
          <div>
            <h1 className="banner-rest__title">{carta?.restaurante ?? 'SaborSync Lima'}</h1>
            <p className="banner-rest__subtitle">Cocina fresca y gestión rápida de pedidos.</p>
          </div>
          <div className="banner-rest__meta">
            <div>Carta digital en línea</div>
          </div>
        </section>

        {ultimoPedido && (
          <section className="seguimiento-box" aria-live="polite">
            <div className="seguimiento-box__row">
              <div>
                <strong>
                  Seguimiento Pedido #{ultimoPedido.id} — S/. {formatearMoneda(ultimoPedido.total)}
                </strong>
                <p className="seguimiento-box__detalle">
                  Pago: {ultimoPedido.metodoPago} |{' '}
                  {ultimoPedido.items.map((i) => `${i.cantidad}x ${i.nombre}`).join(', ')}
                </p>
              </div>
              <span className="seguimiento-box__estado">{ultimoPedido.estado}</span>
            </div>
          </section>
        )}

        <div className="chips-cat" role="tablist" aria-label="Filtrar por categoría">
          <button
            type="button"
            className={`btn-chip ${categoriaFiltro === 'todos' ? 'activa' : ''}`}
            onClick={() => setFiltroCategoria('todos')}
          >
            Todos
          </button>
          {(carta?.categorias ?? []).map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`btn-chip ${categoriaFiltro === String(cat.id) ? 'activa' : ''}`}
              onClick={() => setFiltroCategoria(String(cat.id))}
            >
              {cat.nombre}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid-catalogo" aria-label="Cargando carta">
            <div className="skeleton-card" />
            <div className="skeleton-card" />
            <div className="skeleton-card" />
          </div>
        ) : isError ? (
          <p className="estado-vacio-cliente">
            No se pudo cargar la carta del restaurante. Verifica que el backend esté activo.
          </p>
        ) : productosVisibles.length === 0 ? (
          <p className="estado-vacio-cliente">
            No hay platos disponibles en esta categoría por el momento.
          </p>
        ) : (
          <div className="grid-catalogo">
            {productosVisibles.map((prod, idx) => (
              <article key={prod.id} className="card-plato">
                <img
                  src={IMAGENES_REFERENCIA[idx % IMAGENES_REFERENCIA.length]}
                  alt={prod.nombre}
                  className="card-plato__img"
                  width={300}
                  height={165}
                />
                <div className="card-plato-body">
                  <div>
                    <h3 className="card-plato__title">{prod.nombre}</h3>
                    <p className="card-plato__desc">{prod.descripcion ?? ''}</p>
                  </div>
                  <div className="card-plato__footer">
                    <strong className="card-plato__precio">
                      S/. {formatearMoneda(prod.precio)}
                    </strong>
                    <button
                      type="button"
                      className="btn-gradiente-cliente"
                      onClick={() => agregarAlCarrito(prod)}
                    >
                      + Agregar
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      <ModalCarrito
        open={modalAbierto}
        items={carrito}
        onClose={() => setModalAbierto(false)}
        onConfirmar={confirmarPedido}
      />

      <Toast mensaje={aviso} />
    </div>
  );
}
