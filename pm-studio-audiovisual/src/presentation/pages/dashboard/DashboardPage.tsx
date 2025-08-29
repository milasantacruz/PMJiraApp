import React from 'react';
import { useAuth } from '@shared/stores/authStore';

export const DashboardPage: React.FC = () => {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-primary-900">
                🎬 PM Studio Audiovisual
              </h1>
              <p className="text-gray-600 mt-2">
                Bienvenido, {user?.name || 'Usuario'}
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200"
            >
              Cerrar Sesión
            </button>
          </div>
        </div>

        {/* Contenido del Dashboard */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Tarjeta de Proyectos */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">
              📋 Proyectos
            </h3>
            <p className="text-gray-600 mb-4">
              Gestiona tus proyectos audiovisuales
            </p>
            <button className="bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200">
              Ver Proyectos
            </button>
          </div>

          {/* Tarjeta de Equipos */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">
              👥 Equipos
            </h3>
            <p className="text-gray-600 mb-4">
              Administra tu equipo de trabajo
            </p>
            <button className="bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200">
              Ver Equipos
            </button>
          </div>

          {/* Tarjeta de Tareas */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">
              ✅ Tareas
            </h3>
            <p className="text-gray-600 mb-4">
              Revisa y gestiona tareas pendientes
            </p>
            <button className="bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200">
              Ver Tareas
            </button>
          </div>
        </div>

        {/* Información del Usuario */}
        <div className="mt-8 bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">
            �� Información del Usuario
          </h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Email:</p>
              <p className="font-medium">{user?.email || 'No disponible'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">ID de Cuenta:</p>
              <p className="font-medium">{user?.account_id || 'No disponible'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};