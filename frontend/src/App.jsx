import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';
import ErrorBoundary from './components/ErrorBoundary';
import DashboardLayout from './components/Layout/DashboardLayout';
import Home from './pages/Dashboard/Home';
import Login from './pages/Login';
import Familias from './pages/Familias/Familias';
import Inventario from './pages/Inventario/Inventario';
import Entregas from './pages/Entregas/Entregas';
import Reportes from './pages/Reportes/Reportes';
import NotFound from './pages/NotFound';
import ManualUsuario from './pages/ManualUsuario';

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: 'rgba(255, 255, 255, 0.9)',
              color: '#1e293b',
              border: '1px solid #e2e8f0',
              borderRadius: '16px',
              padding: '12px 20px',
              fontSize: '0.9rem',
              fontWeight: '600',
              boxShadow: '0 10px 25px -5px rgba(99, 102, 241, 0.05), 0 8px 16px -6px rgba(99, 102, 241, 0.05)',
              fontFamily: '"Outfit", sans-serif',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
            },
            success: {
              style: {
                borderLeft: '4px solid #10b981',
                background: 'rgba(255, 255, 255, 0.95)',
              },
              iconTheme: {
                primary: '#10b981',
                secondary: '#ffffff',
              },
            },
            error: {
              style: {
                borderLeft: '4px solid #ef4444',
                background: 'rgba(255, 255, 255, 0.95)',
              },
              iconTheme: {
                primary: '#ef4444',
                secondary: '#ffffff',
              },
            },
          }}
        />
        <Router>
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/manual" element={<ManualUsuario />} />
            <Route path="/dashboard" element={<DashboardLayout />}>
              <Route index element={<Home />} />
              <Route path="familias" element={<Familias />} />
              <Route path="inventario" element={<Inventario />} />
              <Route path="entregas" element={<Entregas />} />
              <Route path="reportes" element={<Reportes />} />
              <Route path="auditoria" element={<Reportes />} /> {/* Redirige al mismo comp en este prototipo */}
            </Route>
            {/* Página 404 */}
            <Route path="/404" element={<NotFound />} />
            {/* Default fallback */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
