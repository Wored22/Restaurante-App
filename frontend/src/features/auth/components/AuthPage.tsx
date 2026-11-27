import { useState } from 'react';
import { LogoSaborSync } from '@/components';
import { AuthPanelDerecho } from '@/features/auth/components/AuthPanelDerecho';
import { LoginForm } from '@/features/auth/components/LoginForm';
import { RecuperarFlow } from '@/features/auth/components/RecuperarFlow';
import { RegistroForm } from '@/features/auth/components/RegistroForm';
import type { AlertaAuth, VistaAuth } from '@/features/auth/types/auth.types';
import './auth.css';

export function AuthPage() {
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
    <div className={esPrincipal ? 'auth-split' : 'auth-wave-layout'}>
      <div className="auth-left">
        <div className="auth-logo-wrap">
          <LogoSaborSync />
        </div>

        {alerta && (
          <div
            role="alert"
            className={`alerta-msg ${alerta.tipo === 'error' ? 'alerta-error' : 'alerta-ok'}`}
          >
            {alerta.texto}
          </div>
        )}

        {vista === 'login' && <LoginForm onIrAVista={irAVista} onAlerta={setAlerta} />}
        {vista === 'registro' && <RegistroForm onIrAVista={irAVista} onAlerta={setAlerta} />}
        {!esPrincipal && (
          <RecuperarFlow
            vista={vista}
            onIrAVista={irAVista}
            onAlerta={setAlerta}
            onCompletado={handleRecuperacionCompleta}
          />
        )}
      </div>

      {esPrincipal ? <AuthPanelDerecho /> : <div className="wave-bg" aria-hidden="true" />}
    </div>
  );
}
