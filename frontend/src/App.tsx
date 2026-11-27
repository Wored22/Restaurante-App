import { lazy, Suspense } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from '@/components';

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
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <Suspense fallback={<div style={{ padding: '2rem' }}>Cargando...</div>}>
            <Routes>
              <Route path="/" element={<AuthPage />} />
              <Route path="/cliente" element={<ClientePage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
