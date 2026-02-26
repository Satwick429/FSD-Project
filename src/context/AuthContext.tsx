import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '@/types';
import { getUsers, saveUsers, generateId } from '@/utils/storage';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => string | null;
  signup: (name: string, email: string, password: string, role: 'patient' | 'doctor' | 'pharmacist') => string | null;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('vma_current_user');
    if (stored) {
      try { setUser(JSON.parse(stored)); } catch { /* ignore */ }
    }
  }, []);

  const login = (email: string, password: string): string | null => {
    const users = getUsers();
    const found = users.find(u => u.email === email && u.password === password);
    if (!found) return 'Invalid email or password';
    if (found.status === 'suspended') return 'Account suspended. Contact admin.';
    setUser(found);
    localStorage.setItem('vma_current_user', JSON.stringify(found));
    return null;
  };

  const signup = (name: string, email: string, password: string, role: 'patient' | 'doctor' | 'pharmacist'): string | null => {
    const users = getUsers();
    if (users.find(u => u.email === email)) return 'Email already registered';
    const newUser: User = { id: generateId(), name, email, password, role, status: 'active' };
    users.push(newUser);
    saveUsers(users);
    setUser(newUser);
    localStorage.setItem('vma_current_user', JSON.stringify(newUser));
    return null;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('vma_current_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
