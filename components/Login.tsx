import React, { useState } from 'react';
import { Role } from '../types';
import { UserIcon, LockIcon } from './icons';

interface LoginProps {
  onLogin: (username: string, password: string, role: Role) => void;
  isLoading: boolean;
  error: string | null;
}

const Login: React.FC<LoginProps> = ({ onLogin, isLoading, error: apiError }) => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('password');
  const [selectedRole, setSelectedRole] = useState<Role>(Role.ADMIN);
  const [formError, setFormError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username && password && selectedRole) {
      setFormError('');
      onLogin(username, password, selectedRole);
    } else {
      setFormError('Por favor, ingrese usuario, contraseña y seleccione un rol.');
    }
  };

  const RoleButton = ({ role }: { role: Role }) => (
    <button
      type="button"
      onClick={() => setSelectedRole(role)}
      className={`w-full py-3 px-4 rounded-lg text-sm font-semibold transition-all duration-300 ${
        selectedRole === role
          ? 'shadow-neumorphic-inset bg-base-100 text-primary'
          : 'shadow-neumorphic hover:shadow-neumorphic-pressed'
      }`}
    >
      {role.charAt(0).toUpperCase() + role.slice(1)}
    </button>
  );

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-full max-w-md p-8 space-y-8 rounded-3xl shadow-neumorphic bg-base-100">
        <div className="text-center">
          <img src="/LOGOMAERO.png" alt="Logo Maero" className="mx-auto h-20 w-auto" />
          <h1 className="text-4xl font-bold text-slate-800 mt-4">Abasto J-MAC</h1>
          <p className="mt-2 text-slate-600">Sistema de Gestión by B&G Systems</p>       
        </div>
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label htmlFor="role" className="text-sm font-medium text-slate-700">Seleccione su rol:</label>
            <div className="grid grid-cols-2 gap-4">
              <RoleButton role={Role.ADMIN} />
              <RoleButton role={Role.REPARTIDOR} />
            </div>
          </div>
          
          <div className="relative">
            <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Usuario"
              className="w-full pl-12 pr-4 py-3 bg-base-100 rounded-lg shadow-neumorphic-inset focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          <div className="relative">
            <LockIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Contraseña"
              className="w-full pl-12 pr-4 py-3 bg-base-100 rounded-lg shadow-neumorphic-inset focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          {(formError || apiError) && <p className="text-danger text-sm text-center">{formError || apiError}</p>}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 bg-primary text-white font-bold rounded-lg shadow-neumorphic hover:bg-primary/90 active:shadow-neumorphic-pressed transition-all duration-200 disabled:opacity-70 disabled:cursor-wait"
          >
            {isLoading ? 'Ingresando...' : 'Iniciar Sesión'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
