import React, { createContext, useState, useCallback } from 'react';
import type { Usuario } from '../types/database.types';
import { authService, type RegisterPayload } from '../services/auth.service';

interface AuthContextType {
  user: Usuario | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: string, expectedRole?: 'CLIENTE' | 'ADMIN') => Promise<Usuario>;
  register: (payload: RegisterPayload) => Promise<Usuario>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Sesión gestionada estrictamente en memoria (OWASP Frontend Security - sin localStorage)
  const [user, setUser] = useState<Usuario | null>(null);

  const login = useCallback(
    async (email: string, password: string, expectedRole?: 'CLIENTE' | 'ADMIN') => {
      const loggedUser = await authService.login(email, password);
      const actualRole = (loggedUser.rol_nombre || '').trim().toUpperCase();
      const isAdminAccount = actualRole === 'ADMIN' || actualRole === 'ADMINISTRADOR';

      if (expectedRole === 'CLIENTE' && isAdminAccount) {
        throw new Error(
          'Esta cuenta pertenece a un Administrador/Club. Cambia a la pestaña "Soy Club / Admin" para ingresar.'
        );
      }

      if (expectedRole === 'ADMIN' && !isAdminAccount) {
        throw new Error(
          'Esta cuenta pertenece a un Jugador. Cambia a la pestaña "Soy Jugador" para ingresar.'
        );
      }

      setUser(loggedUser);
      return loggedUser;
    },
    []
  );

  const register = useCallback(async (payload: RegisterPayload) => {
    const newUser = await authService.register(payload);
    setUser(newUser);
    return newUser;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isAdmin: user?.rol_nombre === 'ADMIN',
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};