import { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import { db } from '../store';
import { Button, Card, Input, Select } from '../components/UI';
import { Mail, Lock, UserPlus, LogIn, ArrowRight, Sparkles } from 'lucide-react';

export default function AuthPage() {
  const { login, signup } = useAuth();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [settings, setSettings] = useState(db.getSettings());

  useEffect(() => {
    const interval = setInterval(() => setSettings(db.getSettings()), 2000);
    return () => clearInterval(interval);
  }, []);

  const orgName = settings.organizationName || 'GESHWWA';
  const tagline = settings.tagline || 'Ho West Welfare';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [form, setForm] = useState({
    fullName: '', email: '', password: '', confirmPassword: '',
    contact: '', nationality: 'Ghanaian', placeOfBirth: '', dateOfBirth: '',
    staffId: '', regdNo: '', ssnit: '', currentStation: '', school: '',
    gender: 'Male' as 'Male' | 'Female',
    maritalStatus: 'Single' as 'Married' | 'Widowed' | 'Single' | 'Divorced',
    nextOfKin: '', nextOfKinContact: '',
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const err = login(email, password);
    if (err) setError(err);
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (form.password !== form.confirmPassword) { setError('Passwords do not match'); return; }
    if (!form.fullName || !form.email || !form.contact || !form.staffId || !form.school) {
      setError('PLEASE FILL IN ALL REQUIRED FIELDS: FULL NAME, STAFF ID, EMAIL, CONTACT, PASSWORD, AND STATION / SCHOOL');
      return;
    }
    if (form.contact.replace(/\D/g, '').length !== 10) {
      setError('CONTACT NUMBER MUST BE EXACTLY 10 DIGITS');
      return;
    }
    const err = signup(form);
    if (err) { setError(err); }
    else {
      setSuccess('Registration successful! You can now log in.');
      setMode('login');
      setEmail(form.email);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center p-4 md:p-8 relative overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-200/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-teal-200/30 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-amber-200/20 rounded-full blur-3xl" />

      <div className="w-full max-w-xl relative z-10">
        {/* Brand header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 text-white font-bold text-4xl shadow-2xl shadow-emerald-700/40 mb-5 overflow-hidden">
            {settings.logoDataUrl ? (
              <img src={settings.logoDataUrl} alt="Logo" className="w-full h-full object-cover" />
            ) : (
              orgName.charAt(0).toUpperCase()
            )}
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">{orgName} Portal</h1>
          <div className="inline-flex items-center gap-2 mt-3 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
            <Sparkles size={14} />
            {tagline}
          </div>
          <p className="text-sm text-slate-500 mt-3">Ghana Education Service — Unity is Strength</p>
        </div>

        <Card className="w-full !p-8 md:!p-10 shadow-2xl shadow-emerald-900/10">
          {/* Mode toggle */}
          <div className="flex gap-1.5 mb-8 p-1.5 bg-slate-100 rounded-2xl">
            {(['login', 'signup'] as const).map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); setError(null); setSuccess(null); }}
                className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all ${
                  mode === m ? 'bg-white text-emerald-700 shadow-md' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {m === 'login' ? 'Sign In' : 'Register'}
              </button>
            ))}
          </div>

          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              {mode === 'login' ? 'Welcome back 👋' : 'Create your account'}
            </h2>
            <p className="text-sm text-slate-500 mt-1.5">
              {mode === 'login' ? 'Sign in to access your welfare portal.' : 'Join the GESHWWA community.'}
            </p>
          </div>

          {error && (
            <div className="mb-5 p-4 bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-2xl font-semibold flex items-start gap-2">
              <span className="text-lg leading-none">⚠️</span> {error}
            </div>
          )}
          {success && (
            <div className="mb-5 p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-2xl font-semibold flex items-start gap-2">
              <span className="text-lg leading-none">✓</span> {success}
            </div>
          )}

           {mode === 'login' ? (
             <form onSubmit={handleLogin} className="space-y-5">
               <Input label="Email Address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required showRequiredMark={false} icon={<Mail size={16} />} />
               <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required showRequiredMark={false} icon={<Lock size={16} />} />
              <Button className="w-full" size="lg" type="submit">
                <LogIn size={18} /> Sign In <ArrowRight size={16} />
              </Button>
              <p className="text-sm text-center text-slate-500">
                New member?{' '}
                <button type="button" onClick={() => setMode('signup')} className="text-emerald-700 font-bold hover:underline">
                  Create an account
                </button>
              </p>
            </form>
          ) : (
            <form onSubmit={handleSignup} className="space-y-4 max-h-[60vh] overflow-y-auto pr-2 -mr-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="Full Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
                <Input label="Contact" value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} required />
              </div>
              <Input label="Email Address" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required icon={<Mail size={16} />} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required icon={<Lock size={16} />} />
                <Input label="Confirm Password" type="password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} required />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="Nationality" value={form.nationality} onChange={(e) => setForm({ ...form, nationality: e.target.value })} />
                <Input label="Place of Birth" value={form.placeOfBirth} onChange={(e) => setForm({ ...form, placeOfBirth: e.target.value })} />
              </div>
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                 <Input label="Date of Birth" type="date" value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} />
                 <Input label="Staff ID" value={form.staffId} onChange={(e) => setForm({ ...form, staffId: e.target.value })} required />
               </div>
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                 <Input label="Regd. No." value={form.regdNo} onChange={(e) => setForm({ ...form, regdNo: e.target.value })} />
                 <Input label="SSNIT No." value={form.ssnit} onChange={(e) => setForm({ ...form, ssnit: e.target.value })} />
               </div>
               <Input label="Station / School" value={form.school} onChange={(e) => setForm({ ...form, school: e.target.value, currentStation: e.target.value })} placeholder="e.g. Ho West District — Dzolo-Kpuita Basic School" required />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select label="Gender" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value as 'Male' | 'Female' })}
                  options={[{ value: 'Male', label: 'Male' }, { value: 'Female', label: 'Female' }]} />
                <Select label="Marital Status" value={form.maritalStatus} onChange={(e) => setForm({ ...form, maritalStatus: e.target.value as any })}
                  options={[{ value: 'Single', label: 'Single' }, { value: 'Married', label: 'Married' }, { value: 'Widowed', label: 'Widowed' }, { value: 'Divorced', label: 'Divorced' }]} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="Next of Kin" value={form.nextOfKin} onChange={(e) => setForm({ ...form, nextOfKin: e.target.value })} />
                <Input label="Next of Kin Contact" value={form.nextOfKinContact} onChange={(e) => setForm({ ...form, nextOfKinContact: e.target.value })} />
              </div>
              <Button className="w-full" size="lg" type="submit">
                <UserPlus size={18} /> Register as Member <ArrowRight size={16} />
              </Button>
              <p className="text-sm text-center text-slate-500">
                Already registered?{' '}
                <button type="button" onClick={() => setMode('login')} className="text-emerald-700 font-bold hover:underline">Sign in</button>
              </p>
            </form>
          )}
        </Card>

        {/* Footer */}
        <div className="text-center mt-8">
          <p className="text-xs text-slate-400">
            © {new Date().getFullYear()} GESHWWA — Ghana Education Service, Ho West District
          </p>
        </div>
      </div>
    </div>
  );
}
