import React from 'react';
import { useAuthStoreHybrid } from '@shared/stores/authStoreHybrid';

export const JiraLoginSimple: React.FC = () => {
  const { login, checkAuthStatus, isLoading, error, setError } = useAuthStoreHybrid();

  const handleLogin = async () => {
    try {
      console.log('�� Iniciando autenticación con Jira...');
      setError(null);
      await login();
    } catch (error) {
      console.error('❌ Error en login:', error);
      setError('Error al conectar con Jira');
    }
  };

  const handleCheckAuth = () => {
    console.log('�� Verificando estado de autenticación...');
    checkAuthStatus();
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <div className="w-20 h-20 bg-primary-600 rounded-full flex items-center justify-center">
            <span className="text-white text-2xl font-bold">PM</span>
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          PM Studio Audiovisual
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Gestión de proyectos audiovisuales con Jira
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <div className="space-y-6">
            <div>
              <button
                onClick={handleLogin}
                disabled={isLoading}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Conectando con Jira...
                  </div>
                ) : (
                  'Conectar con Jira'
                )}
              </button>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-md p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-red-800">{error}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Botón opcional para verificar estado */}
            <div className="text-center">
              <button
                onClick={handleCheckAuth}
                className="text-sm text-primary-600 hover:text-primary-500"
              >
                Verificar Estado de Sesión
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};