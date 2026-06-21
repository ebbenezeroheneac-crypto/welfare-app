import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User } from './types';
import { db, seedIfEmpty, logActivity } from './store';

interface AuthCtx {
  user: User | null;
  users: User[];
  login: (email: string, password: string) => string | null;
  logout: () => void;
  signup: (data: Partial<User>) => string | null;
  updateUser: (id: string, patch: Partial<User>) => void;
  deleteUser: (id: string) => void;
  refreshUsers: () => void;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    seedIfEmpty();
    setUsers(db.getUsers());
    const sid = db.getSession();
    if (sid) {
      const found = db.getUsers().find((u) => u.id === sid);
      if (found) setUser(found);
    }
  }, []);

  const refreshUsers = () => setUsers(db.getUsers());

  const login = (email: string, password: string): string | null => {
    const all = db.getUsers();
    const found = all.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (!found) return 'Invalid email or password';
    if (found.status === 'Pending' && found.role === 'member') {
      return 'Your registration is pending admin approval. Please check back later or contact the welfare secretariat.';
    }
    if (found.status === 'Dismissed') {
      return 'This account has been deactivated. Please contact the welfare secretariat.';
    }
    setUser(found);
    db.setSession(found.id);
    logActivity(found.fullName, 'Logged in');
    return null;
  };

  const logout = () => {
    if (user) logActivity(user.fullName, 'Logged out');
    setUser(null);
    db.clearSession();
  };

  const signup = (data: Partial<User>): string | null => {
    const all = db.getUsers();
    if (all.some((u) => u.email.toLowerCase() === (data.email || '').toLowerCase())) {
      return 'Email already registered';
    }
    const newUser: User = {
      id: Math.random().toString(36).slice(2, 10) + Date.now().toString(36),
      role: 'member',
      email: data.email || '',
      password: data.password || 'password123',
      fullName: data.fullName || '',
      contact: data.contact || '',
      nationality: data.nationality,
      placeOfBirth: data.placeOfBirth,
      dateOfBirth: data.dateOfBirth,
      staffId: data.staffId,
      regdNo: data.regdNo,
      ssnit: data.ssnit,
      currentStation: data.currentStation,
      school: data.school,
      gender: data.gender,
      maritalStatus: data.maritalStatus,
      nextOfKin: data.nextOfKin,
      nextOfKinContact: data.nextOfKinContact,
      children: data.children || [],
      beneficiaries: data.beneficiaries || { father: '', mother: '', spouse: '' },
      status: 'Pending',
      joinDate: new Date().toISOString().slice(0, 10),
      monthlyDue: db.getSettings().monthlyDue,
      totalContributions: 0,
      hasReceivedBenefits: false,
      createdAt: new Date().toISOString(),
    };
    all.push(newUser);
    db.setUsers(all);
    setUsers(all);
    logActivity('system', `New member registration pending: ${newUser.fullName}`);
    return null;
  };

  const updateUser = (id: string, patch: Partial<User>) => {
    const all = db.getUsers();
    const idx = all.findIndex((u) => u.id === id);
    if (idx === -1) return;
    all[idx] = { ...all[idx], ...patch };
    db.setUsers(all);
    setUsers(all);
    if (user && user.id === id) setUser(all[idx]);
    logActivity(user?.fullName || 'system', `Updated profile of ${all[idx].fullName}`);
  };

  const deleteUser = (id: string) => {
    const all = db.getUsers();
    const target = all.find((u) => u.id === id);
    const filtered = all.filter((u) => u.id !== id);
    db.setUsers(filtered);
    setUsers(filtered);
    if (user && user.id === id) {
      setUser(null);
      db.clearSession();
    }
    logActivity(user?.fullName || 'system', `Deleted user: ${target?.fullName}`);
  };

  return (
    <Ctx.Provider value={{ user, users, login, logout, signup, updateUser, deleteUser, refreshUsers }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
