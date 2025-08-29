import React from 'react';
import { useAuthStoreHybrid } from '@shared/stores/authStoreHybrid';
import { DashboardLayout } from '@presentation/components/dashboard/DashboardLayout';
import {useAuth} from '@shared/hooks/useAuth'

export const DashboardPageSimple: React.FC = () => {
  const { user } = useAuthStoreHybrid();
  const { 
    userRole, 
    isAdmin, 
    isMember, 
    canCreateProjects,
    canManageTeams 
  } = useAuth();

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto">
      { isAdmin && <button>Admin</button>}
      {canCreateProjects && <button>Create Project</button>}
      {canManageTeams && <button>Manage Teams</button>}
        {/* Título de Bienvenida */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            🎬 Bienvenido a PM Studio
          </h1>
          <p className="text-gray-600">
            Gestiona tus proyectos audiovisuales de manera eficiente
          </p>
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
            <button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors">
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
              <p className="text-sm text-gray-600">Nombre:</p>
              <p className="font-medium">{user?.name || 'No disponible'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Email:</p>
              <p className="font-medium">{user?.email || user?.account_id || 'No disponible'}</p>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};