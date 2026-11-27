import { AlertTriangle, Ban, FileQuestion, Home, RotateCcw, ServerCrash } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BrandLogo } from '@/components/BrandLogo';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ThemeToggle } from '@/components/ThemeToggle';

export type HttpErrorCode = 400 | 403 | 404 | 500;

interface HttpErrorViewProps {
  statusCode?: number;
  title?: string;
  message?: string;
  onRetry?: () => void;
}

const ERROR_CONFIG: Record<HttpErrorCode, { title: string; message: string }> = {
  400: {
    title: 'Solicitud inválida',
    message: 'Los datos enviados no son válidos o la petición está incompleta.',
  },
  403: {
    title: 'Acceso denegado',
    message: 'No tienes permisos suficientes para acceder a esta sección.',
  },
  404: {
    title: 'Página no encontrada',
    message: 'La ruta o recurso que estás buscando no existe o fue movido.',
  },
  500: {
    title: 'Error interno del servidor',
    message: 'Ocurrió un fallo inesperado. Inténtalo nuevamente en unos momentos.',
  },
};

function renderErrorIcon(code: number) {
  if (code === 403) return <Ban className="w-8 h-8 text-destructive" />;
  if (code === 404) return <FileQuestion className="w-8 h-8 text-primary" />;
  if (code >= 500) return <ServerCrash className="w-8 h-8 text-destructive" />;
  return <AlertTriangle className="w-8 h-8 text-warning" />;
}

export function HttpErrorView({
  statusCode = 404,
  title,
  message,
  onRetry,
}: HttpErrorViewProps) {
  const navigate = useNavigate();
  const known =
    statusCode === 400 || statusCode === 403 || statusCode === 404 || statusCode === 500
      ? ERROR_CONFIG[statusCode]
      : ERROR_CONFIG[500];

  return (
    <div className="min-h-screen bg-surface text-foreground flex flex-col">
      <header className="bg-card border-b border-border px-6 py-3.5 flex items-center justify-between">
        <BrandLogo to="/" compact />
        <ThemeToggle />
      </header>

      <main className="flex-1 grid place-items-center p-6">
        <Card className="max-w-md w-full text-center p-8">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-muted grid place-items-center mb-4">
            {renderErrorIcon(statusCode)}
          </div>
          <p className="text-sm font-bold text-primary tracking-widest mb-1">
            ERROR {statusCode}
          </p>
          <h1 className="text-2xl font-bold text-foreground mb-2">{title ?? known.title}</h1>
          <p className="text-sm text-muted-foreground mb-6">{message ?? known.message}</p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button variant="gradient" size="pill" onClick={() => navigate('/')}>
              <Home className="w-4 h-4" />
              Ir al inicio
            </Button>
            {onRetry ? (
              <Button variant="secondary" size="pill" onClick={onRetry}>
                <RotateCcw className="w-4 h-4" />
                Reintentar
              </Button>
            ) : (
              <Button variant="secondary" size="pill" onClick={() => navigate(-1)}>
                Volver atrás
              </Button>
            )}
          </div>
        </Card>
      </main>
    </div>
  );
}
