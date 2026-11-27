import { useState } from 'react';
import { BarChart3, Headphones } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Alert, BrandLogo, Button, ThemeToggle } from '@/components';
import { LoginView } from '@/features/auth/pages/LoginView';
import { RecuperarView } from '@/features/auth/pages/RecuperarView';
import { RegistroView } from '@/features/auth/pages/RegistroView';
import type { AlertaAuth, VistaAuth } from '@/features/auth/types/auth.types';

export function AuthPage() {
  const navigate = useNavigate();
  const [vista, setVista] = useState<VistaAuth>('login');
  const [alerta, setAlerta] = useState<AlertaAuth | null>(null);

  const irAVista = (nuevaVista: VistaAuth) => {
    setAlerta(null);
    setVista(nuevaVista);
  };

  const handleRecuperacionCompleta = (mensaje: string) => {
    setVista('login');
    setAlerta({ texto: mensaje, tipo: 'ok' });
  };

  const esPrincipal = vista === 'login' || vista === 'registro';

  return (
    <div
      className={`min-h-screen bg-background text-foreground grid grid-cols-1 ${esPrincipal ? 'lg:grid-cols-2' : 'lg:grid-cols-[1.25fr_0.75fr]'} overflow-hidden`}
    >
      <div className="flex flex-col justify-center px-6 py-8 sm:px-12 lg:px-[12%] min-w-0">
        <div className="flex items-center justify-between mb-6">
          <BrandLogo />
          <ThemeToggle />
        </div>

        {alerta && (
          <Alert variant={alerta.tipo === 'error' ? 'error' : 'success'} className="mb-4">
            {alerta.texto}
          </Alert>
        )}

        {vista === 'login' && <LoginView onIrAVista={irAVista} onAlerta={setAlerta} />}
        {vista === 'registro' && <RegistroView onIrAVista={irAVista} onAlerta={setAlerta} />}
        {!esPrincipal && (
          <RecuperarView
            vista={vista}
            onIrAVista={irAVista}
            onAlerta={setAlerta}
            onCompletado={handleRecuperacionCompleta}
          />
        )}
      </div>

      {esPrincipal ? (
        <div className="hidden lg:flex relative [background:var(--gradient-panel)] m-6 rounded-2xl flex-col justify-center items-center p-8 overflow-hidden min-w-0">
          <Link
            to="/cliente"
            className="absolute top-6 text-white font-medium text-sm inline-flex items-center gap-1.5 hover:underline"
          >
            <Headphones className="w-4 h-4" />
            Ver Carta Cliente
          </Link>

          <div className="bg-card/95 text-card-foreground rounded-2xl p-8 max-w-[360px] w-full shadow-xl relative border border-border/50">
            <h2 className="text-2xl font-bold leading-tight text-foreground mb-3">
              Monitorea tu restaurante fácil
            </h2>
            <p className="text-sm text-muted-foreground mb-6">
              Optimiza tu cocina y tus ventas con SaborSync.
            </p>
            <Button
              variant="primary"
              size="pill"
              className="bg-accent text-accent-foreground hover:opacity-90"
              onClick={() => navigate('/cliente')}
            >
              Explorar Carta
            </Button>

            <div className="absolute -bottom-6 -right-4 bg-card text-card-foreground border border-border px-5 py-3 rounded-2xl shadow-lg flex items-center gap-3">
              <div
                className="w-9 h-9 rounded-full bg-warning-soft text-primary grid place-items-center"
                aria-hidden="true"
              >
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Ganancia de hoy</div>
                <div className="text-base font-extrabold text-primary">S/. 350.40</div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div
          className="hidden lg:block relative [background:var(--gradient-panel)] before:content-[''] before:absolute before:-top-[10%] before:-left-32 before:w-64 before:h-[120%] before:bg-background before:rounded-[50%] before:shadow-xl"
          aria-hidden="true"
        />
      )}
    </div>
  );
}
