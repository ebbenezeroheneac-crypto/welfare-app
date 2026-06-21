import { useState, useMemo } from 'react';
import { useAuth } from '../AuthContext';
import { db, uid, logActivity, formatDate, formatDateTime, ghc } from '../store';
import { Payment, BenefitApplication, Complaint, BenefitType, Child } from '../types';
import { Button, Card, CardHeader, Input, Select, Textarea, Badge, Table, EmptyState, Modal } from '../components/UI';
import {
  CreditCard, Heart, ClipboardList, MessageSquare, AlertCircle, Plus, Trash2,
  ArrowUpRight, ArrowRight, Calendar, CheckCircle2, XCircle, Clock, Send, Sparkles, Wallet, FileText, User as UserIcon, Download
} from 'lucide-react';

export default function MemberPortal({ active }: { active: string }) {
  const { user, updateUser } = useAuth();
  if (!user) return null;

  const myPayments = db.getPayments().filter((p) => p.memberId === user.id);
  const myApplications = db.getApplications().filter((a) => a.memberId === user.id);
  const myComplaints = db.getComplaints().filter((c) => c.memberId === user.id);
  const settings = db.getSettings();

  const totalPaid = myPayments.reduce((s, p) => s + p.amount, 0);
  const monthsPaid = myPayments.length;
  const isMature = monthsPaid >= settings.maturityMonths;
  const pendingApps = myApplications.filter((a) => a.status === 'Pending').length;
  const approvedApps = myApplications.filter((a) => a.status === 'Approved').length;
  const pendingDisbursement = myApplications.filter((a) => a.status === 'Approved' && a.disbursementStatus !== 'Disbursed').length;
  const disbursedTotal = myApplications.filter((a) => a.disbursementStatus === 'Disbursed').reduce((s, a) => s + a.amount, 0);

  if (active === 'dashboard') {
    return (
      <div className="space-y-6">
        {/* Hero card */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 via-emerald-800 to-teal-900 p-8 md:p-10 text-white shadow-2xl shadow-emerald-900/20">
          <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-white/10" />
          <div className="absolute -bottom-32 -left-20 w-96 h-96 rounded-full bg-white/5" />
          <div className="absolute top-8 right-8 w-32 h-32 rounded-full bg-amber-400/20 blur-3xl" />

          <div className="relative flex items-start justify-between flex-wrap gap-6">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur border border-white/20 flex items-center justify-center font-bold text-xl shadow-lg uppercase">
                  {user.fullName.charAt(0)}
                </div>
                <div>
                  <p className="text-emerald-200 text-xs font-bold uppercase tracking-widest">Hello,</p>
                  <h2 className="text-2xl md:text-3xl font-bold tracking-tight uppercase">{user.fullName.split(' ')[0]} 👋</h2>
                </div>
              </div>
              <p className="text-emerald-100 text-sm mt-1 uppercase font-semibold">{user.school || user.currentStation || 'Valued Member'}</p>
              <p className="text-emerald-200/80 text-xs mt-1 uppercase font-bold">Staff ID: {user.staffId || '—'}</p>

              <div className="mt-8">
                <p className="text-emerald-200 text-[10px] font-bold uppercase tracking-[0.2em]">Your Wallet Balance</p>
                <p className="text-4xl md:text-5xl font-bold tracking-tight mt-2">{ghc(totalPaid)}</p>
                <div className="flex items-center gap-2 mt-3 flex-wrap">
                  <Badge color={isMature ? 'green' : 'amber'} className="!bg-white/15 !text-white !border !border-white/20">
                    {isMature ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                    {isMature ? 'CONTRIBUTION MATURE' : `MATURING IN ${settings.maturityMonths - monthsPaid} MO`}
                  </Badge>
                  <Badge color="green" className="!bg-white/15 !text-white !border !border-white/20">
                    <Calendar size={12} />
                    MEMBER SINCE {formatDate(user.joinDate || user.createdAt).toUpperCase()}
                  </Badge>
                  {pendingDisbursement > 0 && (
                    <Badge color="blue" className="!bg-blue-500/30 !text-white !border !border-white/20 animate-pulse">
                      💰 {pendingDisbursement} PENDING DISBURSEMENT
                    </Badge>
                  )}
                  {disbursedTotal > 0 && (
                    <Badge color="green" className="!bg-emerald-500/30 !text-white !border !border-white/20">
                      ✓ {ghc(disbursedTotal)} RECEIVED
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-3">
                <QuickStat label="Months Paid" value={`${monthsPaid}`} />
                <QuickStat label="Pending" value={pendingApps} />
                <QuickStat label="Approved" value={approvedApps} />
                <QuickStat label="Monthly" value={ghc(settings.monthlyDue)} />
              </div>
            </div>
          </div>
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <QuickAction icon={<Heart size={22} />} label="APPLY BENEFIT" color="from-rose-500 to-rose-600" onClick={() => document.dispatchEvent(new CustomEvent('nav', { detail: 'apply' }))} />
          <QuickAction icon={<ClipboardList size={22} />} label="MY APPLICATIONS" color="from-blue-500 to-blue-600" onClick={() => document.dispatchEvent(new CustomEvent('nav', { detail: 'applications' }))} />
          <QuickAction icon={<Wallet size={22} />} label="PAYMENTS" color="from-amber-500 to-amber-600" onClick={() => document.dispatchEvent(new CustomEvent('nav', { detail: 'payments' }))} />
          <QuickAction icon={<MessageSquare size={22} />} label="COMPLAINTS" color="from-purple-500 to-purple-600" onClick={() => document.dispatchEvent(new CustomEvent('nav', { detail: 'complaints' }))} />
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader
              title="Recent Payments"
              subtitle="Last 5 monthly dues deductions"
              icon={<CreditCard size={20} />}
              action={<Badge color="emerald">Source: Deducted</Badge>}
            />
            {myPayments.length === 0 ? (
              <EmptyState message="No payments recorded yet" title="Nothing here yet" />
            ) : (
              <div className="space-y-2">
                {myPayments.slice(0, 5).map((p) => (
                  <div key={p.id} className="flex items-center justify-between p-3 rounded-2xl hover:bg-emerald-50/50 transition">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                        <CreditCard size={18} />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 text-sm uppercase">{p.month}</p>
                        <p className="text-xs text-slate-500 uppercase font-bold">Monthly dues — {p.source}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-emerald-700">{ghc(p.amount)}</p>
                      <p className="text-[11px] text-emerald-600 flex items-center justify-end gap-1 font-bold uppercase">
                        <CheckCircle2 size={10} /> Paid
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card>
            <CardHeader title="Recent Applications" subtitle="Your benefit requests" icon={<FileText size={20} />} />
            {myApplications.length === 0 ? (
              <EmptyState message="No benefit applications yet" title="Start with an application" />
            ) : (
              <div className="space-y-2">
                {myApplications.slice(0, 5).map((a) => (
                  <div key={a.id} className="flex items-center justify-between p-3 rounded-2xl hover:bg-emerald-50/50 transition">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${
                        a.status === 'Approved' ? 'bg-emerald-50 text-emerald-700' :
                        a.status === 'Rejected' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700'
                      }`}>
                        <Heart size={18} />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 text-sm uppercase">{a.type}</p>
                        <p className="text-xs text-slate-500 uppercase font-bold">{formatDate(a.createdAt)}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-slate-900">{ghc(a.amount)}</p>
                      <Badge color={a.status === 'Approved' ? 'green' : a.status === 'Rejected' ? 'red' : 'amber'}>
                        {a.status.toUpperCase()}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    );
  }

  if (active === 'profile') return <ProfileEditor user={user} updateUser={updateUser} />;
  if (active === 'apply') return <ApplyBenefit user={user} mature={isMature} settings={settings} monthsPaid={monthsPaid} />;
  if (active === 'applications') return <MyApplications apps={myApplications} />;
  if (active === 'payments') return <MyPayments payments={myPayments} totalPaid={totalPaid} monthly={settings.monthlyDue} maturity={settings.maturityMonths} />;
  if (active === 'complaints') return <MyComplaints user={user} complaints={myComplaints} />;

  return null;
}

function QuickStat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="bg-white/10 backdrop-blur border border-white/15 rounded-2xl p-3 min-w-[100px]">
      <p className="text-[10px] text-emerald-200 font-bold uppercase tracking-widest">{label}</p>
      <p className="text-xl font-bold text-white mt-1 uppercase">{value}</p>
    </div>
  );
}

function QuickAction({ icon, label, color, onClick }: { icon: React.ReactNode; label: string; color: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="group bg-white rounded-3xl p-5 shadow-[0_2px_20px_rgba(15,76,59,0.06)] border border-emerald-50/60 hover:shadow-[0_8px_30px_rgba(15,76,59,0.12)] transition-all text-left">
      <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${color} text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
        {icon}
      </div>
      <p className="mt-4 font-bold text-slate-900 text-xs uppercase tracking-wider">{label}</p>
      <p className="text-[10px] text-emerald-700 mt-1 font-bold flex items-center gap-1 uppercase">
        Tap to open <ArrowUpRight size={10} />
      </p>
    </button>
  );
}

function ProfileEditor({ user, updateUser }: { user: any; updateUser: (id: string, patch: any) => void }) {
  const [form, setForm] = useState({
    fullName: user.fullName, contact: user.contact, email: user.email,
    nationality: user.nationality || '', placeOfBirth: user.placeOfBirth || '', dateOfBirth: user.dateOfBirth || '',
    staffId: user.staffId || '', regdNo: user.regdNo || '', ssnit: user.ssnit || '',
    currentStation: user.currentStation || '', school: user.school || '',
    gender: user.gender || 'Male', maritalStatus: user.maritalStatus || 'Single',
    nextOfKin: user.nextOfKin || '', nextOfKinContact: user.nextOfKinContact || '',
    children: (user.children || []) as Child[],
    beneficiaries: user.beneficiaries || { father: '', mother: '', spouse: '' },
  });
  const [saved, setSaved] = useState(false);

  const addChild = () => setForm({ ...form, children: [...form.children, { name: '', dob: '' }] });
  const removeChild = (i: number) => setForm({ ...form, children: form.children.filter((_, idx) => idx !== i) });
  const updateChild = (i: number, field: keyof Child, value: string) => {
    const children = form.children.map((c, idx) => (idx === i ? { ...c, [field]: value.toUpperCase() } : c));
    setForm({ ...form, children });
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.contact.replace(/\D/g, '').length !== 10) {
      alert('CONTACT MUST BE EXACTLY 10 DIGITS.');
      return;
    }
    updateUser(user.id, form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <form onSubmit={save} className="space-y-6">
      {saved && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-2xl font-bold flex items-center gap-2 uppercase">
          <CheckCircle2 size={18} /> Profile saved successfully
        </div>
      )}

      {/* Profile header */}
      <div className="bg-gradient-to-br from-emerald-700 to-teal-800 rounded-3xl p-8 text-white relative overflow-hidden shadow-xl">
        <div className="absolute -top-20 -right-20 w-60 h-60 rounded-full bg-white/10" />
        <div className="relative flex items-center gap-5 flex-wrap">
          <div className="w-20 h-20 rounded-3xl bg-white/15 backdrop-blur border border-white/20 flex items-center justify-center font-bold text-4xl shadow-xl uppercase">
            {user.fullName.charAt(0)}
          </div>
          <div>
            <h2 className="text-2xl font-bold tracking-tight uppercase">{user.fullName}</h2>
            <p className="text-emerald-200 text-sm mt-1">{user.email}</p>
            <div className="flex gap-2 mt-3 flex-wrap">
              <Badge color="green" className="!bg-white/15 !text-white !border !border-white/20"><UserIcon size={10} /> {user.status?.toUpperCase() || 'ACTIVE'}</Badge>
              {user.staffId && <Badge color="green" className="!bg-white/15 !text-white !border !border-white/20">ID: {user.staffId.toUpperCase()}</Badge>}
            </div>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader title="Personal Information" subtitle="CORE MEMBER DETAILS" icon={<UserIcon size={20} />} />
        <div className="grid md:grid-cols-2 gap-5">
          <Input label="Full Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value.toLowerCase() })} required capitalize={false} />
          <Input label="Contact" value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value.replace(/\D/g, '').slice(0, 10) })} required hint="EXACTLY 10 DIGITS" />
          <Input label="Nationality" value={form.nationality} onChange={(e) => setForm({ ...form, nationality: e.target.value })} />
          <Input label="Place of Birth" value={form.placeOfBirth} onChange={(e) => setForm({ ...form, placeOfBirth: e.target.value })} />
          <Input label="Date of Birth" type="date" value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} />
          <Input label="Staff ID" value={form.staffId} onChange={(e) => setForm({ ...form, staffId: e.target.value })} required />
          <Input label="Regd. No." value={form.regdNo} onChange={(e) => setForm({ ...form, regdNo: e.target.value })} />
          <Input label="SSNIT No." value={form.ssnit} onChange={(e) => setForm({ ...form, ssnit: e.target.value })} />
          <Input label="Station / School" value={form.school} onChange={(e) => setForm({ ...form, school: e.target.value, currentStation: e.target.value })} placeholder="E.G. HO WEST DISTRICT — DZOLO-KPUITA BASIC SCHOOL" required />
          <Select label="Gender" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}
            options={[{ value: 'Male', label: 'MALE' }, { value: 'Female', label: 'FEMALE' }]} />
          <Select label="Marital Status" value={form.maritalStatus} onChange={(e) => setForm({ ...form, maritalStatus: e.target.value })}
            options={[{ value: 'Single', label: 'SINGLE' }, { value: 'Married', label: 'MARRIED' }, { value: 'Widowed', label: 'WIDOWED' }, { value: 'Divorced', label: 'DIVORCED' }]} />
          <Input label="Next of Kin" value={form.nextOfKin} onChange={(e) => setForm({ ...form, nextOfKin: e.target.value })} />
          <Input label="Next of Kin Contact" value={form.nextOfKinContact} onChange={(e) => setForm({ ...form, nextOfKinContact: e.target.value })} />
        </div>
      </Card>

      <Card>
        <CardHeader
          title="Record of Children"
          subtitle="CHILDREN COVERED UNDER YOUR WELFARE"
          icon={<Sparkles size={20} />}
          action={<Button variant="soft" onClick={addChild}><Plus size={16} /> ADD CHILD</Button>}
        />
        <div className="space-y-3">
          {form.children.length === 0 && <p className="text-sm text-slate-500 italic text-center py-6 uppercase font-bold">No children added yet.</p>}
          {form.children.map((c, i) => (
            <div key={i} className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-3 items-end p-4 bg-slate-50/50 rounded-2xl">
              <Input label="Name" value={c.name} onChange={(e) => updateChild(i, 'name', e.target.value)} />
              <Input label="Date of Birth" type="date" value={c.dob} onChange={(e) => updateChild(i, 'dob', e.target.value)} />
              <Button variant="danger" onClick={() => removeChild(i)}><Trash2 size={16} /></Button>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <CardHeader title="Beneficiaries" subtitle="FOR BEREAVEMENT BENEFIT CLAIMS" icon={<Heart size={20} />} />
        <div className="grid md:grid-cols-3 gap-4">
          <Input label="Father" value={form.beneficiaries.father} onChange={(e) => setForm({ ...form, beneficiaries: { ...form.beneficiaries, father: e.target.value.toUpperCase() } })} />
          <Input label="Mother" value={form.beneficiaries.mother} onChange={(e) => setForm({ ...form, beneficiaries: { ...form.beneficiaries, mother: e.target.value.toUpperCase() } })} />
          <Input label="Spouse" value={form.beneficiaries.spouse} onChange={(e) => setForm({ ...form, beneficiaries: { ...form.beneficiaries, spouse: e.target.value.toUpperCase() } })} />
        </div>
      </Card>

      <div className="flex justify-end gap-3">
        <Button variant="secondary" type="button">CANCEL</Button>
        <Button size="lg" type="submit">SAVE PROFILE <ArrowUpRight size={16} /></Button>
      </div>
    </form>
  );
}

function ApplyBenefit({ user, mature, settings, monthsPaid }: { user: any; mature: boolean; settings: any; monthsPaid: number }) {
  const [type, setType] = useState<BenefitType>('Marriage');
  const [description, setDescription] = useState('');
  const [docName, setDocName] = useState('');
  const [docData, setDocData] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const benefitInfo: Record<BenefitType, { amount: number; note: string }> = {
    Marriage: { amount: settings.marriageBenefit, note: 'Marriage benefit + attendance tracking' },
    Hospitalization: { amount: settings.hospitalizationBenefit, note: 'Hospitalization support' },
    'Spouse Death': { amount: settings.spouseDeathBenefit, note: 'Spouse bereavement + 2 bottles Castle Bridge' },
    'Parent Death': { amount: settings.parentDeathBenefit, note: 'Parent bereavement support' },
    'Member Death': { amount: settings.memberDeathBenefit, note: 'Bereavement + 2 bottles + 4 crates minerals' },
    'Retirement/Release/Transfer/Study Leave': {
      amount: user.hasReceivedBenefits ? Math.round((user.totalContributions || 0) * 0.3) + 100 : Math.round((user.totalContributions || 0) * 0.75) + 100,
      note: user.hasReceivedBenefits ? 'Prior benefits received: 30% of contributions + GH₵100' : 'No prior benefits: 75% of contributions + GH₵100',
    },
  };
  const info = benefitInfo[type];

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) {
      alert('FILE TOO LARGE. MAXIMUM SIZE IS 20MB.');
      e.target.value = '';
      return;
    }
    setDocName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => {
      setDocData(String(ev.target?.result || ''));
    };
    reader.readAsDataURL(file);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || !docData) {
      alert('DESCRIPTION AND DOCUMENT ARE REQUIRED.');
      return;
    }

    const apps = db.getApplications();
    const now = new Date().toISOString();

    // Auto-reject if contributions are not matured
    if (!mature) {
      apps.unshift({
        id: uid(), memberId: user.id, memberName: user.fullName, type,
        description: description.toUpperCase(), amount: info.amount, documentUrl: docName,
        status: 'Rejected',
        reviewNote: `SYSTEM AUTO-REJECTED: MEMBER HAS NOT MET THE MINIMUM ${settings.maturityMonths} MONTHS OF CONTRIBUTIONS REQUIRED FOR BENEFIT ELIGIBILITY.`,
        reviewedBy: 'SYSTEM',
        reviewedAt: now,
        createdAt: now,
        autoRejected: true,
        autoRejectReason: `CONTRIBUTIONS NOT MATURED. REQUIRED: ${settings.maturityMonths} MONTHS.`,
        disbursementStatus: 'Not Applicable',
        disbursementNote: docData, // STORE DATA FOR SYSTEM RECORD
      });
      db.setApplications(apps);
      logActivity('SYSTEM', `Auto-rejected immature benefit application`, `${user.fullName} - ${type}`);
      setSubmitted(true);
      setDescription(''); setDocName(''); setDocData('');
      setTimeout(() => setSubmitted(false), 6000);
      return;
    }

    // Normal application flow for matured members
    apps.unshift({
      id: uid(), memberId: user.id, memberName: user.fullName, type,
      description: description.toUpperCase(), amount: info.amount, documentUrl: docName, status: 'Pending',
      createdAt: now,
      disbursementStatus: 'Pending Disbursement',
      disbursementNote: docData, // STORE DATA FOR DISBURSEMENT
    });
    db.setApplications(apps);
    logActivity(user.fullName, `Applied for ${type} benefit`, `GH₵${info.amount}`);
    setSubmitted(true);
    setDescription(''); setDocName(''); setDocData('');
    setTimeout(() => setSubmitted(false), 3500);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
       {!mature && (
         <div className="p-5 bg-rose-50 border border-rose-200 rounded-3xl flex items-start gap-4 shadow-sm">
           <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
             <AlertCircle size={22} />
           </div>
           <div className="flex-1">
             <p className="font-bold text-rose-800 uppercase tracking-tight">⚠️ CONTRIBUTIONS NOT YET MATURED — APPLICATION WILL BE AUTO-REJECTED</p>
             <p className="text-sm text-rose-700 mt-2 uppercase font-bold tracking-tight">
               A MINIMUM OF <span className="font-black text-rose-900">{settings.maturityMonths} MONTHS</span> OF CONTRIBUTIONS IS REQUIRED FOR BENEFIT ELIGIBILITY. YOUR APPLICATION WILL BE AUTOMATICALLY REJECTED BY THE SYSTEM. PLEASE WAIT UNTIL YOUR CONTRIBUTIONS MATURE BEFORE APPLYING.
             </p>
             <p className="text-xs text-rose-600 mt-2 font-black uppercase">
               CURRENT: {Math.min(monthsPaid || 0, settings.maturityMonths)} / {settings.maturityMonths} MONTHS
             </p>
           </div>
         </div>
       )}

       {mature && (
         <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-3xl flex items-start gap-4 shadow-sm">
           <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
             <CheckCircle2 size={22} />
           </div>
           <div className="flex-1">
             <p className="font-bold text-emerald-800 uppercase tracking-tight">✓ CONTRIBUTIONS MATURED — ELIGIBLE FOR BENEFITS</p>
             <p className="text-sm text-emerald-700 mt-1 uppercase font-bold">
               YOUR CONTRIBUTIONS HAVE MET THE MINIMUM {settings.maturityMonths} MONTHS REQUIREMENT. YOUR APPLICATION WILL BE REVIEWED BY AN ADMIN.
             </p>
           </div>
         </div>
       )}

      <Card>
        <CardHeader
          title="Apply for a Benefit"
          subtitle="SELECT THE BENEFIT TYPE AND ATTACH SUPPORTING DOCUMENTS"
          icon={<Heart size={20} />}
        />
        <form onSubmit={submit} className="space-y-5">
          <Select
            label="Benefit Type"
            value={type}
            onChange={(e) => setType(e.target.value as BenefitType)}
            options={[
              { value: 'Marriage', label: '💍 MARRIAGE' },
              { value: 'Hospitalization', label: '🏥 HOSPITALIZATION' },
              { value: 'Spouse Death', label: '🕊️ SPOUSE DEATH' },
              { value: 'Parent Death', label: '🕊️ PARENT DEATH' },
              { value: 'Member Death', label: '🕊️ MEMBER DEATH (FAMILY APPLIES)' },
              { value: 'Retirement/Release/Transfer/Study Leave', label: '📋 RETIREMENT / RELEASE / TRANSFER / STUDY LEAVE' },
            ]}
          />

          {/* Benefit summary card */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 p-6 shadow-sm">
            <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-emerald-200/40" />
            <div className="relative flex items-start justify-between flex-wrap gap-4">
              <div>
                <p className="text-xs font-black text-emerald-700 uppercase tracking-[0.1em]">ESTIMATED BENEFIT</p>
                <p className="text-4xl md:text-5xl font-black text-emerald-800 mt-2 tracking-tight">{ghc(info.amount)}</p>
                <p className="text-sm text-emerald-700 mt-3 max-w-md uppercase font-black tracking-tight">{info.note}</p>
              </div>
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-xl shadow-emerald-500/30">
                <Heart size={36} />
              </div>
            </div>
          </div>

           <Textarea
             label="Description / Explanation"
             rows={5}
             value={description}
             onChange={(e) => setDescription(e.target.value)}
             placeholder="PLEASE PROVIDE DETAILS OF THE EVENT, DATES, AND ANY RELEVANT INFORMATION..."
             required
           />

           <div>
             <label className="block text-[11px] font-black text-slate-700 mb-2 uppercase tracking-widest">
               Supporting Document <span className="text-rose-600 font-black">*</span>
             </label>
             <div className="border-2 border-dashed border-slate-200 rounded-3xl p-8 text-center hover:border-emerald-300 hover:bg-emerald-50/30 transition cursor-pointer group shadow-sm bg-slate-50/20" onClick={() => document.getElementById('benefit-file')?.click()}>
               <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                 <FileText size={24} />
               </div>
               <p className="font-black text-slate-800 text-sm uppercase tracking-tight">CLICK TO UPLOAD DOCUMENT</p>
               <p className="text-[10px] text-slate-500 mt-1 uppercase font-bold">MAX SIZE 20MB — DEATH CERTIFICATES, ATTESTATION LETTERS, RETIREMENT LETTERS</p>
               <input id="benefit-file" type="file" className="hidden" onChange={handleFile} />
             </div>
             {docName && (
               <div className="mt-3 p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-3 shadow-sm">
                 <FileText size={18} className="text-emerald-700" />
                 <div className="flex-1 min-w-0">
                   <p className="text-sm font-black text-emerald-800 truncate uppercase">{docName}</p>
                   <p className="text-[10px] text-emerald-600 uppercase font-black">DOCUMENT READY FOR SUBMISSION</p>
                 </div>
                 <CheckCircle2 size={18} className="text-emerald-600" />
               </div>
             )}
           </div>

           {submitted && !mature && (
             <div className="p-5 bg-rose-50 border-2 border-rose-200 text-rose-700 text-sm rounded-2xl font-black flex items-start gap-3 shadow-md uppercase">
               <XCircle size={22} className="shrink-0 mt-0.5" />
               <div>
                 <p className="font-black text-base text-rose-800">APPLICATION AUTO-REJECTED BY SYSTEM</p>
                 <p className="text-sm text-rose-700 mt-1">YOUR CONTRIBUTIONS HAVE NOT MET THE MINIMUM {settings.maturityMonths} MONTHS MATURITY REQUIREMENT. PLEASE WAIT UNTIL YOUR CONTRIBUTIONS MATURE BEFORE APPLYING AGAIN.</p>
                 <p className="text-xs text-rose-600 mt-2 font-black">YOU CAN VIEW THIS APPLICATION IN YOUR "MY APPLICATIONS" SECTION.</p>
               </div>
             </div>
           )}

           {submitted && mature && (
             <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-2xl font-black flex items-center gap-2 shadow-md uppercase">
               <CheckCircle2 size={18} /> APPLICATION SUBMITTED SUCCESSFULLY. AWAITING ADMIN REVIEW.
             </div>
           )}

          <Button size="lg" className="w-full" type="submit">
            <Send size={18} /> SUBMIT APPLICATION
          </Button>
        </form>
      </Card>
    </div>
  );
}

function MyApplications({ apps }: { apps: BenefitApplication[] }) {
  const [selected, setSelected] = useState<BenefitApplication | null>(null);

  const downloadDocument = (a: BenefitApplication) => {
    // a.disbursementNote stores the actual data URL in this demo implementation
    const dataUrl = a.disbursementNote;
    if (!dataUrl) {
      alert('ERROR: ACTUAL FILE CONTENT NOT FOUND FOR THIS DEMO RECORD.');
      return;
    }
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `GESHWWA_${a.type.replace(/\s+/g, '_')}_${a.documentUrl || 'DOCUMENT'}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const benefitStyles: Record<string, { icon: string; color: string; bg: string; ring: string }> = {
    'Marriage': { icon: '💍', color: 'text-rose-700', bg: 'bg-rose-50', ring: 'ring-rose-200' },
    'Hospitalization': { icon: '🏥', color: 'text-blue-700', bg: 'bg-blue-50', ring: 'ring-blue-200' },
    'Spouse Death': { icon: '🕊️', color: 'text-slate-700', bg: 'bg-slate-50', ring: 'ring-slate-200' },
    'Parent Death': { icon: '🕊️', color: 'text-amber-700', bg: 'bg-amber-50', ring: 'ring-amber-200' },
    'Member Death': { icon: '🕊️', color: 'text-purple-700', bg: 'bg-purple-50', ring: 'ring-purple-200' },
    'Retirement/Release/Transfer/Study Leave': { icon: '📋', color: 'text-emerald-700', bg: 'bg-emerald-50', ring: 'ring-emerald-200' },
  };

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-3xl p-5 shadow-[0_2px_20px_rgba(15,76,59,0.06)] border border-emerald-50/60">
          <p className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Total</p>
          <p className="text-3xl font-black text-slate-900 mt-2 tracking-tight uppercase">{apps.length}</p>
          <p className="text-[10px] text-slate-500 mt-1 uppercase font-bold">Applications</p>
        </div>
        <div className="bg-gradient-to-br from-amber-50 to-amber-100/50 rounded-3xl p-5 border border-amber-200/60 shadow-sm">
          <p className="text-[11px] font-black text-amber-700 uppercase tracking-widest">Pending</p>
          <p className="text-3xl font-black text-amber-800 mt-2 tracking-tight uppercase">{apps.filter((a) => a.status === 'Pending').length}</p>
          <p className="text-[10px] text-amber-600 mt-1 uppercase font-bold">Under Review</p>
        </div>
        <div className="bg-gradient-to-br from-emerald-50 to-teal-100/50 rounded-3xl p-5 border border-emerald-200/60 shadow-sm">
          <p className="text-[11px] font-black text-emerald-700 uppercase tracking-widest">Approved</p>
          <p className="text-3xl font-black text-emerald-800 mt-2 tracking-tight uppercase">{apps.filter((a) => a.status === 'Approved').length}</p>
          <p className="text-[10px] text-emerald-600 mt-1 uppercase font-bold">{ghc(apps.filter((a) => a.status === 'Approved').reduce((s, a) => s + a.amount, 0))}</p>
        </div>
      </div>

      <Card>
        <CardHeader title="My Benefit Applications" subtitle="TAP TO VIEW DETAILS OR DOWNLOAD DOCUMENTS" icon={<FileText size={20} />} />
        {apps.length === 0 ? (
          <EmptyState message="You have not submitted any applications yet." title="No applications" icon={<Heart size={36} />} />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {apps.map((a) => {
              const style = benefitStyles[a.type] || benefitStyles['Marriage'];
              return (
                <div
                  key={a.id}
                  className="group relative bg-white rounded-3xl p-6 border border-slate-100 hover:border-emerald-200 hover:shadow-[0_8px_30px_rgba(15,76,59,0.12)] transition-all cursor-pointer shadow-sm"
                  onClick={() => setSelected(a)}
                >
                  <div className="absolute top-4 right-4 flex flex-col gap-1 items-end">
                    <Badge color={a.status === 'Approved' ? 'green' : a.status === 'Rejected' ? 'red' : 'amber'}>
                      {a.status === 'Pending' && <Clock size={10} />}
                      {a.status === 'Approved' && <CheckCircle2 size={10} />}
                      {a.status === 'Rejected' && <XCircle size={10} />}
                      {a.status.toUpperCase()}
                    </Badge>
                    {a.autoRejected && (
                      <Badge color="red" className="!bg-rose-100 !text-rose-700">
                        🔒 SYSTEM REJECTED
                      </Badge>
                    )}
                    {a.status === 'Approved' && a.disbursementStatus !== 'Disbursed' && (
                      <Badge color="blue" className="!bg-blue-100 !text-blue-700">
                        💰 PENDING DISBURSEMENT
                      </Badge>
                    )}
                    {a.disbursementStatus === 'Disbursed' && (
                      <Badge color="green" className="!bg-emerald-100 !text-emerald-700">
                        ✓ DISBURSED
                      </Badge>
                    )}
                  </div>

                  <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-2xl ${style.bg} ring-1 ${style.ring} mb-4`}>
                    <span className="text-lg">{style.icon}</span>
                    <span className={`text-[10px] font-black uppercase tracking-wider ${style.color}`}>{a.type}</span>
                  </div>

                  <p className="text-3xl font-black text-slate-900 tracking-tight">{ghc(a.amount)}</p>

                  <div className="mt-4">
                    <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Submitted</p>
                    <p className="text-sm font-black text-slate-800 mt-0.5 uppercase">{formatDate(a.createdAt)}</p>
                  </div>

                  {a.documentUrl && (
                    <div className="mt-4 flex items-center gap-2 p-3 bg-blue-50 rounded-2xl border border-blue-100 group/doc">
                      <FileText size={14} className="text-blue-700 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-[9px] font-black text-blue-700 uppercase tracking-widest">Document</p>
                        <p className="text-xs text-blue-800 truncate uppercase font-bold">{a.documentUrl}</p>
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); downloadDocument(a); }}
                        className="shrink-0 px-2.5 py-1.5 text-[10px] font-black rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition shadow-md uppercase tracking-wider"
                      >
                        <Download size={10} className="inline mr-1" /> Get
                      </button>
                    </div>
                  )}

                  <div className="mt-4 flex items-center justify-between text-[10px] text-slate-400 font-black uppercase tracking-widest group-hover:text-emerald-700 transition">
                    <span>Tap for details</span>
                    <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <Modal open={!!selected} onClose={() => setSelected(null)} title="Application Details" size="lg" icon={<FileText size={20} />}>
        {selected && (
          <div className="space-y-6">
            {/* Summary */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 via-emerald-800 to-teal-900 p-8 text-white shadow-xl">
              <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10" />
              <div className="absolute bottom-0 right-8 w-24 h-24 rounded-full bg-amber-400/20 blur-2xl" />
              <div className="relative flex items-start justify-between flex-wrap gap-4">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur text-xs font-black uppercase tracking-wider mb-4 border border-white/20">
                    <span className="text-base">{(benefitStyles[selected.type] || benefitStyles['Marriage']).icon}</span>
                    {selected.type.toUpperCase()}
                  </div>
                  <p className="text-[10px] font-black text-emerald-200 uppercase tracking-[0.2em]">Benefit Amount</p>
                  <p className="text-5xl font-black mt-2 tracking-tight">{ghc(selected.amount)}</p>
                </div>
                <Badge color={selected.status === 'Approved' ? 'green' : selected.status === 'Rejected' ? 'red' : 'amber'} className="!bg-white/15 !text-white !border !border-white/20 !text-xs !px-4 !py-2 font-black uppercase tracking-widest">
                  {selected.status.toUpperCase()}
                </Badge>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 rounded-2xl shadow-sm border border-slate-100">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Submitted Date</p>
                <p className="text-sm font-black text-slate-800 mt-1 uppercase tracking-tight">{formatDate(selected.createdAt)}</p>
              </div>
              {selected.reviewedAt && (
                <div className="p-4 bg-slate-50 rounded-2xl shadow-sm border border-slate-100">
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Reviewed Date</p>
                  <p className="text-sm font-black text-slate-800 mt-1 uppercase tracking-tight">{formatDate(selected.reviewedAt)}</p>
                </div>
              )}
            </div>

            {selected.autoRejected && (
              <div className="p-5 bg-rose-50 border-2 border-rose-200 rounded-3xl flex items-start gap-4 shadow-sm">
                <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                  <XCircle size={22} />
                </div>
                <div className="flex-1">
                  <p className="font-black text-rose-800 text-base uppercase tracking-tight">🔒 Application Auto-Rejected by System</p>
                  <p className="text-sm text-rose-700 mt-2 uppercase font-bold tracking-tight leading-relaxed">
                    {selected.autoRejectReason || 'THIS APPLICATION WAS AUTOMATICALLY REJECTED BECAUSE YOUR CONTRIBUTIONS HAD NOT MET THE MINIMUM MATURITY THRESHOLD AT THE TIME OF SUBMISSION.'}
                  </p>
                  <p className="text-xs text-rose-600 mt-2 font-black uppercase tracking-wider">ADMIN CANNOT OVERRIDE THIS DECISION. PLEASE WAIT FOR YOUR CONTRIBUTIONS TO MATURE BEFORE APPLYING AGAIN.</p>
                </div>
              </div>
            )}

            {/* Disbursement Status */}
            {selected.status === 'Approved' && selected.disbursementStatus !== 'Disbursed' && (
              <div className="p-5 bg-blue-50 border-2 border-blue-200 rounded-3xl flex items-start gap-4 shadow-sm">
                <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                  <Wallet size={22} />
                </div>
                <div className="flex-1">
                  <p className="font-black text-blue-800 text-base uppercase tracking-tight">💰 Approved — Pending Disbursement</p>
                  <p className="text-sm text-blue-700 mt-2 uppercase font-bold leading-relaxed">
                    YOUR APPLICATION HAS BEEN APPROVED. YOUR BENEFIT OF <span className="font-black text-blue-900">{ghc(selected.amount)}</span> IS BEING PROCESSED FOR DISBURSEMENT.
                  </p>
                  <p className="text-xs text-blue-600 mt-2 font-black uppercase tracking-wider">PLEASE ALLOW A FEW WORKING DAYS FOR PROCESSING. CONTACT THE SECRETARIAT IF YOU HAVE QUESTIONS.</p>
                </div>
              </div>
            )}

            {selected.disbursementStatus === 'Disbursed' && (
              <div className="p-5 bg-emerald-50 border-2 border-emerald-200 rounded-3xl flex items-start gap-4 shadow-sm">
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <CheckCircle2 size={22} />
                </div>
                <div className="flex-1">
                  <p className="font-black text-emerald-800 text-base uppercase tracking-tight">✓ Funds Disbursed Successfully</p>
                  <p className="text-sm text-emerald-700 mt-2 uppercase font-bold leading-relaxed">
                    {ghc(selected.amount)} HAS BEEN DISBURSED TO YOU ON {selected.disbursedAt ? formatDate(selected.disbursedAt).toUpperCase() : '—'}
                  </p>
                  {selected.disbursementNote && (
                    <p className="text-xs text-emerald-600 mt-2 font-black uppercase tracking-wider">REFERENCE: {selected.disbursementNote.toUpperCase()}</p>
                  )}
                </div>
              </div>
            )}

            <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 shadow-inner">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Your Explanation</p>
              <p className="text-sm font-black text-slate-700 leading-relaxed uppercase">{selected.description || 'NO DESCRIPTION PROVIDED.'}</p>
            </div>

            {selected.documentUrl && (
              <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-3xl border border-blue-200 shadow-sm">
                <div className="flex items-start gap-4 flex-wrap">
                  <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-600/30 shrink-0">
                    <FileText size={28} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-black text-blue-700 uppercase tracking-widest">Supporting Document</p>
                    <p className="text-lg font-black text-blue-900 mt-1 truncate uppercase">{selected.documentUrl}</p>
                    <p className="text-xs text-blue-700 mt-1 uppercase font-bold">YOUR ATTACHED DOCUMENT — AVAILABLE FOR DOWNLOAD</p>
                  </div>
                  <div className="flex flex-col gap-2 w-full sm:w-auto">
                    <Button size="lg" onClick={() => downloadDocument(selected)}>
                      <Download size={18} /> DOWNLOAD DOCUMENT
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {selected.reviewNote && (
              <div className="p-6 bg-emerald-50 rounded-3xl border border-emerald-200 shadow-inner">
                <p className="text-[10px] font-black text-emerald-700 uppercase tracking-[0.2em] mb-3">Admin's Review Note</p>
                <p className="text-sm font-black text-emerald-800 leading-relaxed uppercase">{selected.reviewNote}</p>
              </div>
            )}

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <Button variant="secondary" onClick={() => setSelected(null)}>CLOSE</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function MyPayments({ payments, totalPaid, monthly, maturity }: { payments: Payment[]; totalPaid: number; monthly: number; maturity: number }) {
  const byMonth = useMemo(() => {
    const map = new Map<string, number>();
    payments.forEach((p) => map.set(p.month, (map.get(p.month) || 0) + p.amount));
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [payments]);

  return (
    <div className="space-y-6">
      {/* Wallet card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2 relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 via-emerald-800 to-teal-900 p-8 text-white shadow-2xl shadow-emerald-900/20">
          <div className="absolute -top-20 -right-20 w-60 h-60 rounded-full bg-white/10" />
          <div className="absolute bottom-0 right-0 w-40 h-40 rounded-full bg-amber-400/20 blur-3xl" />
          <div className="relative">
            <div className="flex items-center gap-2 text-emerald-200 text-[10px] font-black uppercase tracking-[0.2em]">
              <Wallet size={14} /> Total Contributions
            </div>
            <p className="text-5xl font-black tracking-tight mt-3">{ghc(totalPaid)}</p>
            <div className="flex items-center gap-3 mt-6 flex-wrap">
              <Badge color="green" className="!bg-white/15 !text-white !border !border-white/20 font-black tracking-widest"><CreditCard size={10} /> {ghc(monthly)} / MONTH</Badge>
              <Badge color="green" className="!bg-white/15 !text-white !border !border-white/20 font-black tracking-widest"><Calendar size={10} /> {byMonth.length} MONTHS RECORDED</Badge>
              <Badge color={byMonth.length >= maturity ? 'green' : 'amber'} className="!bg-white/15 !text-white !border !border-white/20 font-black tracking-widest">
                <CheckCircle2 size={10} /> {byMonth.length >= maturity ? 'MATURE' : `${byMonth.length}/${maturity} MONTHS`}
              </Badge>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-[0_2px_20px_rgba(15,76,59,0.06)] border border-emerald-50/60 flex flex-col justify-center">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Monthly Trend</p>
          <div className="flex items-end gap-1.5 h-28 mt-4">
            {byMonth.slice(0, 12).reverse().map(([m, amt]) => {
              const max = Math.max(...byMonth.map(([, a]) => a), 1);
              return (
                <div key={m} className="flex-1 flex flex-col items-center gap-1 group">
                  <div className="w-full bg-gradient-to-t from-emerald-500 to-emerald-400 rounded-t-lg group-hover:from-emerald-600 transition-all shadow-sm" style={{ height: `${(amt / max) * 100}%`, minHeight: '4px' }} />
                  <span className="text-[9px] text-slate-400 font-black uppercase">{m.slice(5)}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <Card>
        <CardHeader title="Monthly Payment Ledger" subtitle="DEDUCTED AT SOURCE BY GES — HO WEST DISTRICT" icon={<CreditCard size={20} />} />
        {byMonth.length === 0 ? (
          <EmptyState message="No payment records yet. Payments are imported by the admin from monthly broadsheet." title="No records" />
        ) : (
          <Table headers={['Month', 'Amount', 'Status']}>
            {byMonth.map(([month, amount]) => (
              <tr key={month} className="hover:bg-emerald-50/30 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                      <Calendar size={18} />
                    </div>
                    <div>
                      <p className="font-black text-slate-900 uppercase tracking-tight">{month}</p>
                      <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Monthly dues deduction</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <p className="text-lg font-black text-slate-900 tracking-tight">{ghc(amount)}</p>
                </td>
                <td className="px-6 py-4">
                  <Badge color="green" className="font-black tracking-widest"><CheckCircle2 size={10} /> PAID</Badge>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </div>
  );
}

function MyComplaints({ user, complaints }: { user: any; complaints: Complaint[] }) {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    const all = db.getComplaints();
    all.unshift({
      id: uid(), memberId: user.id, memberName: user.fullName,
      subject: subject.toUpperCase(), message: message.toUpperCase(), status: 'Open', createdAt: new Date().toISOString(),
    });
    db.setComplaints(all);
    logActivity(user.fullName, 'Submitted a complaint', subject);
    setSubject(''); setMessage(''); setSubmitted(true);
    setTimeout(() => setSubmitted(false), 2500);
  };

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Card>
        <CardHeader title="Submit a Complaint" subtitle="RAISE AN ISSUE WITH THE WELFARE SECRETARIAT" icon={<MessageSquare size={20} />} />
        <form onSubmit={submit} className="space-y-5">
          <Input label="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="E.G. MISSING PAYMENT FOR JAN 2024" required />
          <Textarea label="Message" rows={6} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="PROVIDE DETAILS..." required />
          {submitted && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-2xl font-black flex items-center gap-2 shadow-sm uppercase">
              <CheckCircle2 size={18} /> COMPLAINT SUBMITTED SUCCESSFULLY
            </div>
          )}
          <Button size="lg" className="w-full" type="submit"><Send size={18} /> SUBMIT COMPLAINT</Button>
        </form>
      </Card>

      <Card>
        <CardHeader title="My Complaints" subtitle={`${complaints.length} TOTAL COMPLAINTS`} icon={<ClipboardList size={20} />} />
        {complaints.length === 0 ? (
          <EmptyState message="You have not submitted any complaints yet." title="Nothing here" />
        ) : (
          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
            {complaints.map((c) => (
              <div key={c.id} className="p-5 rounded-3xl border border-slate-100 hover:border-emerald-200 transition shadow-sm bg-white">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="font-black text-slate-900 text-base uppercase tracking-tight">{c.subject}</p>
                    <p className="text-[10px] text-slate-500 mt-1 uppercase font-black tracking-widest">{formatDateTime(c.createdAt)}</p>
                  </div>
                  <Badge color={c.status === 'Resolved' ? 'green' : c.status === 'In Progress' ? 'amber' : 'blue'}>
                    {c.status === 'Open' && <Clock size={10} />}
                    {c.status === 'Resolved' && <CheckCircle2 size={10} />}
                    {c.status.toUpperCase()}
                  </Badge>
                </div>
                <p className="text-sm font-black text-slate-700 mt-3 leading-relaxed uppercase">{c.message}</p>
                {c.response && (
                  <div className="mt-4 p-4 bg-emerald-50 rounded-2xl border border-emerald-200 shadow-inner">
                    <p className="text-[10px] font-black text-emerald-700 uppercase tracking-widest mb-2">Admin Response</p>
                    <p className="text-sm font-black text-emerald-800 leading-relaxed uppercase">{c.response}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
