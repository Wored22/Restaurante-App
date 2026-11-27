import { useState, type FormEvent } from 'react';
import { Modal } from '@/components';
import { formatearMoneda } from '@/lib/format';
import type { ItemPedido } from '@/lib/pedidos-store';

interface ModalCarritoProps {
  open: boolean;
  items: ItemPedido[];
  onClose: () => void;
  onConfirmar: (nombreCliente: string, metodoPago: string) => void;
}

export function ModalCarrito({ open, items, onClose, onConfirmar }: ModalCarritoProps) {
  const [nombreCliente, setNombreCliente] = useState('');
  const [metodoPago, setMetodoPago] = useState('Yape');

  const total = items.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (items.length === 0) return;
    onConfirmar(nombreCliente, metodoPago);
  };

  return (
    <Modal open={open} title="Tu Pedido y Pago Digital" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className="carrito-items">
          {items.length === 0 ? (
            <p className="estado-vacio-cliente">Tu carrito está vacío.</p>
          ) : (
            items.map((item) => (
              <div key={item.id} className="carrito-item">
                <span>
                  {item.cantidad}x {item.nombre}
                </span>
                <strong>S/. {formatearMoneda(item.precio * item.cantidad)}</strong>
              </div>
            ))
          )}
        </div>

        <p className="carrito-total">
          Total: S/. <span>{formatearMoneda(total)}</span>
        </p>

        <div className="campo-modal">
          <label htmlFor="nombreCliente">Tu nombre</label>
          <input
            type="text"
            id="nombreCliente"
            value={nombreCliente}
            onChange={(e) => setNombreCliente(e.target.value)}
            placeholder="Ej. Wilder Orellana"
          />
        </div>

        <div className="campo-modal">
          <label htmlFor="metodoPago">Método de pago digital</label>
          <select
            id="metodoPago"
            value={metodoPago}
            onChange={(e) => setMetodoPago(e.target.value)}
          >
            <option value="Yape">Yape</option>
            <option value="Plin">Plin</option>
            <option value="Tarjeta de crédito/débito">Tarjeta de crédito/débito</option>
          </select>
        </div>

        <div className="modal-acciones">
          <button type="button" className="btn-link-nav" onClick={onClose}>
            Seguir viendo
          </button>
          <button type="submit" className="btn-gradiente-cliente" disabled={items.length === 0}>
            Confirmar y Pagar
          </button>
        </div>
      </form>
    </Modal>
  );
}
