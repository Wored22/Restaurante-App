import { lazy, Suspense } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { ErrorBoundary, HttpErrorView } from '@/components';
import { useTheme } from '@/lib/theme';

const AuthPage = lazy(() =>
  import('@/features/auth').then((mod) => ({ default: mod.AuthPage })),
);
const ClientePage = lazy(() =>
  import('@/features/cliente').then((mod) => ({ default: mod.ClientePage })),
);
const AdminPage = lazy(() =>
  import('@/features/admin').then((mod) => ({ default: mod.AdminPage })),
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
  },
});

export function App() {
  const { theme } = useTheme();

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <Suspense
            fallback={
              <div className="min-h-screen bg-background text-muted-foreground grid place-items-center">
                Cargando...
              </div>
            }
          >
            <Routes>
              <Route path="/" element={<AuthPage />} />
              <Route path="/menu" element={<ClientePage />} />
              <Route path="/cliente" element={<Navigate to="/menu" replace />} />
              <Route path="/admin/*" element={<AdminPage />} />
              <Route path="/error/400" element={<HttpErrorView statusCode={400} />} />
              <Route path="/error/403" element={<HttpErrorView statusCode={403} />} />
              <Route path="/error/404" element={<HttpErrorView statusCode={404} />} />
              <Route path="/error/500" element={<HttpErrorView statusCode={500} />} />
              <Route path="*" element={<HttpErrorView statusCode={404} />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
        <Toaster theme={theme} richColors position="bottom-right" />
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
