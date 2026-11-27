import { Link, useNavigate } from 'react-router-dom';

export function AuthPanelDerecho() {
  const navigate = useNavigate();

  return (
    <div className="auth-right">
      <Link to="/cliente" className="soporte-link">
        🎧 Ver Carta Cliente
      </Link>
      <div className="promo-card">
        <h2>Monitorea tu restaurante fácil</h2>
        <p>Optimiza tu cocina y tus ventas con SaborSync.</p>
        <button type="button" className="btn-saber" onClick={() => navigate('/cliente')}>
          Explorar Carta
        </button>

        <div className="ganancia-pill">
          <div className="ganancia-icon" aria-hidden="true">
            📊
          </div>
          <div>
            <div className="ganancia-label">Ganancia de hoy</div>
            <div className="ganancia-monto">S/. 350.40</div>
          </div>
        </div>
      </div>
    </div>
  );
}
