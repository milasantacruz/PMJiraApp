import { useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { LoginPageHybrid } from '@presentation/pages/auth/LoginPageHybrid';
import { DashboardPageSimple } from '@presentation/pages/dashboard/DashboardPageSimple';
import { AuthServiceFactory } from '@data/services/auth/AuthServiceFactory';
import { CallbackPage } from '@presentation/pages/auth/CallbackPage';
import { useAuthStoreHybrid } from '@shared/stores/authStoreHybrid';

console.log('�� App.tsx loading...')

function App() {
  console.log('🔧 App component created');
  const initializedRef = useRef(false);
  const { initializeAuth } = useAuthStoreHybrid();
  
  // Inicializar servicios de autenticación SOLO UNA VEZ
  useEffect(() => {
    console.log('🔄 App useEffect triggered, initialized:', initializedRef.current);
    if (initializedRef.current) { 
      console.log('⏭️ Auth services already initialized, skipping...'); 
      return; 
    }
    
    const initializeServices = async () => {
      try {
        console.log('⚙️ Initializing auth services...');
        
        // ✅ VERIFICAR ESTADO DE LOCALSTORAGE ANTES DE INICIALIZAR
        const beforeTokens = localStorage.getItem('jira_tokens');
        const beforeUser = localStorage.getItem('jira_user');
        console.log('🔍 App.tsx - Estado ANTES de inicializar servicios:', {
          hasTokens: !!beforeTokens,
          hasUser: !!beforeUser
        });
        
        await AuthServiceFactory.initializeServices();
        
        // ✅ RESTAURAR AUTENTICACIÓN AL INICIALIZAR
        console.log('🔄 Restaurando estado de autenticación...');
        const authRestored = await initializeAuth();
        console.log('✅ Estado de autenticación restaurado:', authRestored);
        
        initializedRef.current = true;
        console.log('✅ Auth services initialized in App.tsx');
      } catch (error) { 
        console.error('❌ Failed to initialize auth services in App.tsx:', error); 
      }
    };
    
    initializeServices();
  }, [initializeAuth]);

  console.log('🎨 Rendering App component')

  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<LoginPageHybrid />} />
          <Route path="/auth/login" element={<LoginPageHybrid />} />
          <Route path="/auth/callback" element={<CallbackPage />} /> {/* AGREGAR */}
          <Route path="/dashboard" element={<DashboardPageSimple />} />
        </Routes>
      </div>
    </Router>
  );
}

console.log('📦 App component defined')

export default App;