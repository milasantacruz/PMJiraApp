import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStoreHybrid } from '@shared/stores/authStoreHybrid';
import { AuthServiceFactory } from '@data/services/auth/AuthServiceFactory';

interface AuthCallbackProps {
  onSuccess?: () => void;
  onError?: (error: string) => void;
}

export const AuthCallback: React.FC<AuthCallbackProps> = ({ 
  onSuccess, 
  onError 
}) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isProcessing, setIsProcessing] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  
  const { handleCallback, isAuthenticated, user } = useAuthStoreHybrid();
  // ✅ SOLUCIÓN: useRef para protección síncrona
  const hasProcessed = useRef(false);
  const processCallbackCount = useRef(0);
  
  // ✅ INICIALIZAR SERVICIOS ANTES DE PROCESAR CALLBACK
  useEffect(() => {
    const initializeServices = async () => {
      try {
        console.log('🔧 AuthCallback: Inicializando servicios de autenticación...');
        await AuthServiceFactory.initializeServices();
        console.log('✅ AuthCallback: Servicios inicializados correctamente');
        setIsInitialized(true);
      } catch (error) {
        console.error('❌ AuthCallback: Error inicializando servicios:', error);
        setError('Error inicializando servicios de autenticación');
        setIsProcessing(false);
      }
    };
    
    initializeServices();
  }, []);
   
  useEffect(() => {
    // ✅ ESPERAR A QUE LOS SERVICIOS ESTÉN INICIALIZADOS
    if (!isInitialized) {
      console.log('⏳ AuthCallback: Esperando inicialización de servicios...');
      return;
    }
    
    // ✅ PROTECCIÓN SÍNCRONA
    if (hasProcessed.current || isAuthenticated) {
      console.log('⚠️ processCallback ya ejecutado o usuario autenticado, saltando...');
      return;
    }
    
    hasProcessed.current = true; // ✅ Se actualiza INMEDIATAMENTE
    processCallbackCount.current += 1;
    
    console.log(`🚀 processCallback ejecutado #${processCallbackCount.current} (protegido)`);
    console.log('🔄 useEffect ejecutado, dependencias:', {
      searchParams: searchParams.toString(),
      handleCallback: handleCallback.toString(),
      navigate: navigate.toString(),
      onSuccess: onSuccess?.toString(),
      onError: onError?.toString()
    });
    
    const processCallback = async () => {
      console.log('🚀 processCallback iniciado');
      try {
        console.log('🔄 AuthCallback: Procesando callback de OAuth...');
        
        // Extraer parámetros de la URL
        const code = searchParams.get('code');
        const state = searchParams.get('state');
        const errorParam = searchParams.get('error');
        
        console.log('🔍 AuthCallback: Parámetros extraídos:', { code, state, errorParam });

        // Verificar si hay error en la URL
        if (errorParam) {
          const errorMessage = `Error de autorización: ${errorParam}`;
          console.error('❌ AuthCallback: Error en parámetros:', errorMessage);
          setError(errorMessage);
          onError?.(errorMessage);
          setIsProcessing(false);
          return;
        }

        // Verificar que tenemos el código de autorización
        if (!code) {
          const errorMessage = 'No se recibió código de autorización de Jira';
          console.error('❌ AuthCallback:', errorMessage);
          setError(errorMessage);
          onError?.(errorMessage);
          setIsProcessing(false);
          return;
        }

        // Procesar el callback
        console.log('⚙️ AuthCallback: Procesando código de autorización...');
        const result = await handleCallback(code, state || undefined);
        
        if (result.success) {
          console.log('✅ AuthCallback: Autenticación exitosa:', result.user);
          onSuccess?.();
          
          // Redirigir al dashboard después de un breve delay
          setTimeout(() => {
            navigate('/dashboard');
          }, 1000);
          
        } else {
          const errorMessage = result.error || 'Error desconocido durante la autenticación';
          console.error('❌ AuthCallback: Error en autenticación:', errorMessage);
          setError(errorMessage);
          onError?.(errorMessage);
        }
        
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Error inesperado';
        console.error('❌ AuthCallback: Excepción:', errorMessage);
        setError(errorMessage);
        onError?.(errorMessage);
      } finally {
        setIsProcessing(false);
      }
    };
    processCallback();
  },[searchParams, handleCallback, navigate, onSuccess, onError, isAuthenticated, isInitialized]);

  // Mostrar estado de procesamiento
  if (isProcessing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full space-y-8 p-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Procesando autenticación...
            </h2>
            <p className="text-gray-600">
              Estamos verificando tu autorización con Jira
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Mostrar error si ocurrió
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full space-y-8 p-8">
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
              <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Error de autenticación
            </h2>
            <p className="text-red-600 mb-6">
              {error}
            </p>
            <div className="space-y-3">
              <button
                onClick={() => navigate('/auth/login')}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Intentar de nuevo
              </button>
              <button
                onClick={() => navigate('/')}
                className="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
              >
                Volver al inicio
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Mostrar éxito si la autenticación fue exitosa
  if (isAuthenticated && user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full space-y-8 p-8">
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
              <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              ¡Autenticación exitosa!
            </h2>
            <p className="text-gray-600 mb-4">
              Bienvenido, <span className="font-medium">{user.name}</span>
            </p>
            <p className="text-sm text-gray-500 mb-6">
              Redirigiendo al dashboard...
            </p>
            <div className="animate-pulse">
              <div className="h-2 bg-blue-200 rounded w-full mb-2"></div>
              <div className="h-2 bg-blue-200 rounded w-3/4"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Estado por defecto (no debería llegar aquí)
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8 p-8">
        <div className="text-center">
          <p className="text-gray-600">
            Estado inesperado. Redirigiendo...
          </p>
        </div>
      </div>
    </div>
  );
};