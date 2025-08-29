import { useAuthStoreHybrid } from '@shared/stores/authStoreHybrid';
import { useEffect, useState } from 'react';

export type UserRole = 'admin' | 'member' | 'guest';

export const useAuth = () => {
  const {
    isAuthenticated,
    user,
    isLoading,
    error,
    login,
    logout,
    handleCallback,
    getUserRole
  } = useAuthStoreHybrid();

  const [userRole, setUserRole] = useState<UserRole>('guest');
  const [isLoadingRole, setIsLoadingRole] = useState(false);

  // 🎯 CARGAR ROL DEL USUARIO
  useEffect(() => {
    const loadUserRole = async () => {
      if (isAuthenticated && user) {
        setIsLoadingRole(true);
        try {
          const role = await getUserRole();
          setUserRole(role);
          console.log('✅ Rol del usuario cargado:', role);
        } catch (error) {
          console.error('❌ Error cargando rol del usuario:', error);
          setUserRole('guest');
        } finally {
          setIsLoadingRole(false);
        }
      } else {
        setUserRole('guest');
      }
    };

    loadUserRole();
  }, [isAuthenticated, user, getUserRole]);

  // 🎯 VERIFICAR SI ES ADMIN
  const isAdmin = userRole === 'admin';
  
  // 🎯 VERIFICAR SI ES MEMBER
  const isMember = userRole === 'member';
  
  // 🎯 VERIFICAR SI ES GUEST
  const isGuest = userRole === 'guest';

  // 🎯 VERIFICAR PERMISOS ESPECÍFICOS
  const canCreateProjects = isAdmin || isMember;
  const canManageTeams = isAdmin;
  const canAssignTasks = isAdmin || isMember;
  const canReviewDeliverables = isAdmin || isMember;

  return {
    // Estado de autenticación
    isAuthenticated,
    user,
    isLoading,
    error,
    
    // Rol del usuario
    userRole,
    isLoadingRole,
    isAdmin,
    isMember,
    isGuest,
    
    // Permisos
    canCreateProjects,
    canManageTeams,
    canAssignTasks,
    canReviewDeliverables,
    
    // Acciones
    login,
    logout,
    handleCallback
  };
};
