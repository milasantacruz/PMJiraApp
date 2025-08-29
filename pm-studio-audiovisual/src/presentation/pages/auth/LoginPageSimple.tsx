import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { JiraLoginSimple } from '@presentation/components/auth/JiraLoginSimple';
import { useAuthStoreSimple } from '@shared/stores/authStoreSimple';

export const LoginPageSimple: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, setAuthenticated } = useAuthStoreSimple();

  // Simular verificación de autenticación
  useEffect(() => {
    // Simular delay de verificación
    const timer = setTimeout(() => {
      // Por ahora, siempre false para testing
      setAuthenticated(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, [setAuthenticated]);

  // Si está autenticado, redirigir al dashboard
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // Si está verificando, mostrar loading
  if (isAuthenticated === undefined) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Verificando sesión...</p>
        </div>
      </div>
    );
  }

  // Si no está autenticado, mostrar login
  if (!isAuthenticated) {
    return <JiraLoginSimple />;
  }

  // Si está autenticado, no mostrar nada (se redirigirá)
  return null;
};