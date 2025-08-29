import React, { useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { JiraLogin } from '@presentation/components/auth/JiraLogin';
import { useAuth } from '@shared/stores/authStore';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, checkAuthStatus } = useAuth();

  // Memoizar la función para evitar recreaciones
  const checkAuth = useCallback(async () => {
    await checkAuthStatus();
  }, [checkAuthStatus]);

  useEffect(() => {
    // Verificar si ya está autenticado solo una vez al montar
    checkAuth();
  }, []); // Solo se ejecuta al montar

  useEffect(() => {
    // Si ya está autenticado, redirigir al dashboard
    if (isAuthenticated === true) { // Comparación estricta
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // Si está verificando autenticación, mostrar loading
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

  // Si no está autenticado, mostrar formulario de login
  if (isAuthenticated === false) { // Comparación estricta
    return <JiraLogin />;
  }

  // Si está autenticado, no mostrar nada (se redirigirá)
  return null;
};