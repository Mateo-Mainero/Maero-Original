import React, { useState, useEffect } from 'react';
import { User, Role } from '../types';
import * as api from '../api';
import { UserIcon, LockIcon, PlusIcon, EditIcon, Trash2Icon as TrashIcon } from './icons';

const UserManagementPanel: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // State for new user form
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newUserRole, setNewUserRole] = useState<Role>(Role.REPARTIDOR);

  // State for editing user
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editedUsername, setEditedUsername] = useState('');
  const [editedPassword, setEditedPassword] = useState('');
  const [editedRole, setEditedRole] = useState<Role>(Role.REPARTIDOR);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const fetchedUsers = await api.getUsers();
        setUsers(fetchedUsers);
      } catch (error) {
        console.error('Error fetching users:', error);
        setError('No se pudieron cargar los usuarios.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!newUsername.trim() || !newPassword.trim()) {
      setError('El nombre de usuario y la contraseña son obligatorios.');
      return;
    }

    try {
      const newUser = await api.createUser({
        username: newUsername,
        password: newPassword,
        role: newUserRole,
      });
      setUsers([...users, newUser]);
      setNewUsername('');
      setNewPassword('');
      setNewUserRole(Role.REPARTIDOR);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al crear el usuario');
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este usuario?')) {
      try {
        await api.deleteUser(userId);
        setUsers(users.filter(user => user.id !== userId));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error al eliminar el usuario');
      }
    }
  };

  const handleEditClick = (user: User) => {
    setEditingUser(user);
    setEditedUsername(user.username);
    setEditedRole(user.role);
    setEditedPassword('');
    setError(null);
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    const updateData: { username: string; role: Role; password?: string } = {
      username: editedUsername,
      role: editedRole,
    };

    if (editedPassword.trim()) {
      updateData.password = editedPassword;
    }

    try {
      const updatedUser = await api.updateUser(editingUser.id, updateData);
      setUsers(users.map(u => (u.id === editingUser.id ? updatedUser : u)));
      setEditingUser(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al actualizar el usuario');
    }
  };

  return (
    <div className="p-6 bg-base-100 rounded-2xl shadow-neumorphic">
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Gestión de Usuarios</h2>

      {/* Formulario para añadir usuario */}
      <div className="mb-8 p-4 rounded-lg shadow-neumorphic-inset">
        <h3 className="text-xl font-semibold text-slate-700 mb-4">Añadir Nuevo Usuario</h3>
        <form onSubmit={handleCreateUser} className="space-y-4">
           <div className="grid md:grid-cols-3 gap-4">
            <div className="relative">
              <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <input
                type="text"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                placeholder="Nombre de usuario"
                className="w-full pl-10 pr-3 py-2 bg-base-100 rounded-lg shadow-neumorphic-inset focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
            <div className="relative">
              <LockIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Contraseña"
                className="w-full pl-10 pr-3 py-2 bg-base-100 rounded-lg shadow-neumorphic-inset focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
            <select
              value={newUserRole}
              onChange={(e) => setNewUserRole(e.target.value as Role)}
              className="w-full px-3 py-2 bg-base-100 rounded-lg shadow-neumorphic-inset focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              <option value={Role.REPARTIDOR}>Repartidor</option>
              <option value={Role.ADMIN}>Administrador</option>
            </select>
          </div>
          {error && <p className="text-danger text-sm">{error}</p>}
          <button
            type="submit"
            className="w-full md:w-auto flex items-center justify-center gap-2 px-4 py-2 bg-primary text-white font-bold rounded-lg shadow-neumorphic hover:bg-primary/90 active:shadow-neumorphic-pressed transition-all duration-200"
          >
            <PlusIcon className="h-5 w-5" />
            Añadir Usuario
          </button>
        </form>
      </div>

      {/* Lista de usuarios */}
      <div>
        <h3 className="text-xl font-semibold text-slate-700 mb-4">Usuarios Existentes</h3>
        {isLoading ? (
          <p>Cargando usuarios...</p>
        ) : (
          <div className="space-y-3">
            {users.map(user => (
              <div key={user.id} className="p-4 rounded-lg shadow-neumorphic-inset flex justify-between items-center">
                <div>
                  <p className="font-bold text-slate-800">{user.username}</p>
                  <p className="text-sm text-slate-500">{user.role}</p>
                </div>
                <div>
                  <button onClick={() => handleEditClick(user)} className="p-2 rounded-full shadow-neumorphic hover:shadow-neumorphic-pressed active:shadow-neumorphic-inset mr-2">
                    <EditIcon className="h-4 w-4 text-slate-600" />
                  </button>
                  <button 
                    onClick={() => handleDeleteUser(user.id)}
                    className="p-2 rounded-full shadow-neumorphic hover:shadow-neumorphic-pressed active:shadow-neumorphic-inset"
                  >
                    <TrashIcon className="h-4 w-4 text-danger" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit User Modal */}
      {editingUser && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4">
          <div className="bg-base-100 p-6 rounded-2xl shadow-neumorphic w-full max-w-md">
            <h3 className="text-xl font-semibold text-slate-700 mb-6">Editar Usuario</h3>
            <form onSubmit={handleUpdateUser} className="space-y-4">
              <div className="relative">
                <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input
                  type="text"
                  value={editedUsername}
                  onChange={(e) => setEditedUsername(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 bg-base-100 rounded-lg shadow-neumorphic-inset focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
              <div className="relative">
                <LockIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input
                  type="password"
                  value={editedPassword}
                  onChange={(e) => setEditedPassword(e.target.value)}
                  placeholder="Nueva contraseña (opcional)"
                  className="w-full pl-10 pr-3 py-2 bg-base-100 rounded-lg shadow-neumorphic-inset focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
              <select
                value={editedRole}
                onChange={(e) => setEditedRole(e.target.value as Role)}
                className="w-full px-3 py-2 bg-base-100 rounded-lg shadow-neumorphic-inset focus:outline-none focus:ring-2 focus:ring-primary/50"
              >
                <option value={Role.REPARTIDOR}>Repartidor</option>
                <option value={Role.ADMIN}>Administrador</option>
              </select>
              {error && <p className="text-danger text-sm mt-2">{error}</p>}
              <div className="flex justify-end gap-4 mt-6">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 bg-base-200 text-slate-800 font-bold rounded-lg shadow-neumorphic hover:shadow-neumorphic-pressed active:shadow-neumorphic-inset transition-all duration-200"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary text-white font-bold rounded-lg shadow-neumorphic hover:bg-primary/90 active:shadow-neumorphic-pressed transition-all duration-200"
                >
                  Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagementPanel;
