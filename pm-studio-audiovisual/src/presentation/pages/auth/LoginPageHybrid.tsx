import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { JiraLoginSimple } from '@presentation/components/auth/JiraLoginSimple';
import { useAuthStoreHybrid } from '@shared/stores/authStoreHybrid';
import { LoginLayout } from '@presentation/components/layout/LoginLayout';


export const LoginPageHybrid: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStoreHybrid();


  // Redirección solo cuando cambie isAuthenticated
  useEffect(() => {
    if (isAuthenticated === true) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // Si está verificando, mostrar loading (estado inicial)
  if (isAuthenticated === undefined) {
    return (
      <LoginLayout>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Verificando sesión...</p>
        </div>
      </LoginLayout>
    );
  }

  // Si no está autenticado, mostrar login
  if (!isAuthenticated) {
    return (
      <LoginLayout>
        <JiraLoginSimple />
      </LoginLayout>
    );
  }

  // Si está autenticado, no mostrar nada (se redirigirá)
  return null;
};