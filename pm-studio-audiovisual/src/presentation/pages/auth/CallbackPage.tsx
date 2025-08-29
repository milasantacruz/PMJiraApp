import React from 'react';
import { AuthCallback } from '@presentation/components/auth/AuthCallback';

export const CallbackPage: React.FC = () => {
  const handleAuthSuccess = () => {
    console.log('🔄 CallbackPage render, timestamp:', Date.now());
    console.log('🎉 CallbackPage: Autenticación exitosa, redirigiendo al dashboard...');
  };

  const handleAuthError = (error: string) => {
    console.error('❌ CallbackPage: Error de autenticación:', error);
    // Aquí podrías enviar el error a un servicio de analytics o logging
  };

  return (
    <div className="CallbackPage">
      <AuthCallback 
        onSuccess={handleAuthSuccess}
        onError={handleAuthError}
      />
    </div>
  );
};