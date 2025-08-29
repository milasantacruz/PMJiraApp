import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { JiraLogin } from '@presentation/components/auth/JiraLogin';
import { useAuth } from '@shared/stores/authStore';

export const LoginPage: React.FC = () => {
  console.log('LoginPage');
  const navigate = useNavigate();
  const { isAuthenticated, checkAuthStatus } = useAuth();

  useEffect(() => {
    // Verificar si ya está autenticado
    const checkAuth = async () => {
      await checkAuthStatus();
    };
    
    checkAuth();
  }, [checkAuthStatus]);

  useEffect(() => {
    // Si ya está autenticado, redirigir al dashboard
    if (isAuthenticated) {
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
  if (!isAuthenticated) {
    return <JiraLogin />;
  }

  return null;
};