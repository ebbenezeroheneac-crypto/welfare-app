import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './AuthContext';
import AuthPage from './pages/Auth';
import MemberPortal from './pages/MemberPortal';
import AdminPortal from './pages/AdminPortal';
import Layout from './components/Layout';

function AppInner() {
  const { user } = useAuth();
  const [active, setActive] = useState('dashboard');

  useEffect(() => {
    setActive('dashboard');
  }, [user?.role]);

  useEffect(() => {
    const handler = (e: Event) => {
      const ce = e as CustomEvent;
      if (ce.detail) setActive(ce.detail);
    };
    document.addEventListener('nav', handler);
    return () => document.removeEventListener('nav', handler);
  }, []);

  if (!user) return <AuthPage />;

  const content = user.role === 'member' ? <MemberPortal active={active} /> : <AdminPortal active={active} />;

  return (
    <Layout active={active} onChange={setActive}>
      {content}
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}
