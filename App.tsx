
import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { User, Role } from './types';
import Login from './components/Login';
import AdminDashboard from './components/AdminDashboard';
import RepartidorDashboard from './components/RepartidorDashboard';
import { AuthProvider, useAuth } from './contexts/AuthContext';

const PrivateRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isLoading } = useAuth();

  // Si está cargando, mostrar loading
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
          <p className="text-slate-600 text-sm">Verificando...</p>
        </div>
      </div>
    );
  }

  // Si no hay usuario, redirigir a login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Si hay usuario, mostrar el contenido
  return <>{children}</>;
};

const AppContent: React.FC = () => {
  const { user, isLoading, error, login, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (username: string, password: string, role: Role) => {
    try {
      const user = await login(username, password, role);
      if (user) {
        navigate(user.role === Role.ADMIN ? '/admin' : '/repartidor');
      }
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Mostrar loading mientras se verifica la autenticación
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-slate-600">Cargando...</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={
        !user ? (
          <Login onLogin={handleLogin} isLoading={false} error={error} />
        ) : (
          <Navigate to={user.role === Role.ADMIN ? '/admin' : '/repartidor'} replace />
        )
      } />
      <Route path="/admin" element={
        <PrivateRoute>
          {user?.role === Role.ADMIN ? (
            <AdminDashboard user={user} onLogout={handleLogout} />
          ) : (
            <Navigate to="/login" replace />
          )}
        </PrivateRoute>
      } />
      <Route path="/repartidor" element={
        <PrivateRoute>
          {user?.role === Role.REPARTIDOR ? (
            <RepartidorDashboard user={user} onLogout={handleLogout} />
          ) : (
            <Navigate to="/login" replace />
          )}
        </PrivateRoute>
      } />
      <Route path="/" element={
        <Navigate to={user ? (user.role === Role.ADMIN ? '/admin' : '/repartidor') : '/login'} replace />
      } />
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen font-sans text-slate-800">
          <AppContent />
        </div>
      </AuthProvider>
    </Router>
  );
};

export default App;
