import { useState } from 'react';
import { useAuth } from '../AuthContext';
import { db, uid, logActivity, formatDate, formatDateTime, ghc, defaultSettings } from '../store';
import { User, Payment, BenefitApplication, Complaint, MemberStatus, Settings } from '../types';
import { Button, Card, CardHeader, Input, Select, Textarea, Badge, StatCard, Table, EmptyState, Modal, Chip, ActionButton } from '../components/UI';
import {
  Users, FileText, CreditCard, Activity, Settings as SettingsIcon, TrendingUp, CheckCircle2, XCircle, Plus, Download, Upload, Trash2, UserPlus, Search, Filter, Heart, ArrowUpRight, ArrowRight, Clock, Sparkles, Wallet, MessageSquare, BookOpen, Shield, Send, PieChart, User as UserIcon, Banknote, AlertTriangle
} from 'lucide-react';

export default function AdminPortal({ active }: { active: string }) {
  const { user, users, updateUser, deleteUser, signup, refreshUsers } = useAuth();
  if (!user) return null;

  const members = users.filter((u) => u.role === 'member');
  const payments = db.getPayments();
  const applications = db.getApplications();
  const complaints = db.getComplaints();
  const logs = db.getLogs();
  const settings = db.getSettings();

  const totalContributions = payments.reduce((s, p) => s + p.amount, 0);
  const pendingApps = applications.filter((a) => a.status === 'Pending').length;
  const approvedValue = applications.filter((a) => a.status === 'Approved').reduce((s, a) => s + a.amount, 0);

  if (active === 'dashboard') {
    return (
      <div className="space-y-6">
        {/* Hero summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Members" value={members.length} icon={<Users size={22} />} color="emerald" sub={`${members.filter((m) => m.status === 'Active').length} active`} />
          <StatCard label="Total Contributions" value={ghc(totalContributions)} icon={<Wallet size={22} />} color="blue" sub={`${payments.length} payments recorded`} />
          <StatCard label="Pending Reviews" value={pendingApps} icon={<Clock size={22} />} color="amber" sub={`${applications.length} total applications`} />
          <StatCard label="Benefits Paid" value={ghc(approvedValue)} icon={<Heart size={22} />} color="purple" sub={`${applications.filter((a) => a.status === 'Approved').length} approved`} />
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Pending Registrations */}
          <Card>
            <CardHeader
              title="Pending Registrations"
              subtitle="New members awaiting approval"
              icon={<UserPlus size={20} />}
              action={
                members.filter((m) => m.status === 'Pending').length > 0 && (
                  <Badge color="amber" className="!text-sm !px-3 !py-1.5">
                    {members.filter((m) => m.status === 'Pending').length} new
                  </Badge>
                )
              }
            />
            {members.filter((m) => m.status === 'Pending').length === 0 ? (
              <EmptyState message="All registrations have been reviewed." title="All caught up!" icon={<CheckCircle2 size={36} />} />
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {members.filter((m) => m.status === 'Pending').slice(0, 6).map((m: User) => (
                  <div key={m.id} className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 text-white flex items-center justify-center font-bold text-sm shadow-md shrink-0">
                          {m.fullName.charAt(0)}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 text-sm truncate">{m.fullName}</p>
                          <p className="text-xs text-slate-600">{m.email}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5">{m.staffId || 'No staff ID'} • {formatDate(m.createdAt)}</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-3">
                      <button
                        onClick={() => {
                          updateUser(m.id, { status: 'Active' });
                          logActivity('Admin', 'Approved member registration', m.fullName);
                        }}
                        className="flex-1 px-3 py-2 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition"
                      >
                        <CheckCircle2 size={12} className="inline mr-1" /> Approve
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Reject registration for ${m.fullName}?`)) {
                            updateUser(m.id, { status: 'Dismissed' });
                            logActivity('Admin', 'Rejected member registration', m.fullName);
                          }
                        }}
                        className="flex-1 px-3 py-2 text-xs font-bold rounded-xl bg-rose-600 hover:bg-rose-700 text-white transition"
                      >
                        <XCircle size={12} className="inline mr-1" /> Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Membership status */}
          <Card>
            <CardHeader title="Membership Status" subtitle="Distribution by member status" icon={<PieChart size={20} />} />
            <div className="space-y-4">
              {(['Active', 'Pending', 'Retired', 'Transferred', 'Dismissed'] as MemberStatus[]).map((s) => {
                const count = members.filter((m) => m.status === s).length;
                const pct = members.length ? (count / members.length) * 100 : 0;
                return (
                  <div key={s}>
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="font-bold text-slate-700">{s}</span>
                      <span className="font-bold text-slate-900">{count}</span>
                    </div>
                    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all ${
                        s === 'Pending' ? 'bg-gradient-to-r from-amber-500 to-amber-600' :
                        s === 'Dismissed' ? 'bg-gradient-to-r from-rose-500 to-rose-600' :
                        'bg-gradient-to-r from-emerald-500 to-teal-500'
                      }`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Recent activity */}
          <Card>
            <CardHeader title="Recent Activity" subtitle="Latest system actions" icon={<Activity size={20} />} />
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {logs.length === 0 ? (
                <EmptyState message="No activity yet." />
              ) : (
                logs.slice(0, 8).map((l) => (
                  <div key={l.id} className="flex items-start gap-3 p-3 rounded-2xl hover:bg-emerald-50/40 transition">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                      <Sparkles size={14} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-700">
                        <span className="font-bold text-slate-900">{l.actor}</span> {l.action.toLowerCase()}
                      </p>
                      {l.target && <p className="text-xs text-slate-500 mt-0.5 truncate">{l.target}</p>}
                    </div>
                    <span className="text-[10px] text-slate-400 font-bold shrink-0">{formatDateTime(l.createdAt).split(',')[0]}</span>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>

        {/* Monthly trend */}
        <Card>
          <CardHeader title="Monthly Collection Trend" subtitle="Last 12 months" icon={<TrendingUp size={20} />} />
          <div className="pt-4">
            {(() => {
              const byMonth: Record<string, number> = {};
              payments.forEach((p) => { byMonth[p.month] = (byMonth[p.month] || 0) + p.amount; });
              const months = Object.keys(byMonth).sort().slice(-12);
              const max = Math.max(...Object.values(byMonth), 1);
              if (months.length === 0) return <EmptyState message="No payment data yet." title="No data" />;
              return (
                <div className="flex items-end gap-3 h-56 px-2">
                  {months.map((m) => (
                    <div key={m} className="flex-1 flex flex-col items-center gap-2 group">
                      <div className="text-[10px] font-bold text-emerald-700 opacity-0 group-hover:opacity-100 transition">{ghc(byMonth[m])}</div>
                      <div className="w-full bg-gradient-to-t from-emerald-500 to-emerald-400 rounded-t-2xl shadow-lg shadow-emerald-500/20 hover:from-emerald-600 hover:to-emerald-500 transition-all cursor-pointer" style={{ height: `${(byMonth[m] / max) * 100}%`, minHeight: '8px' }} />
                      <div className="text-[10px] font-bold text-slate-500">{m.slice(2).replace('-', '/')}</div>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
        </Card>
      </div>
    );
  }

  if (active === 'members') return <MembersManager members={members} updateUser={updateUser} deleteUser={deleteUser} signup={signup} refreshUsers={refreshUsers} settings={settings} />;
  if (active === 'admins') return <AdminsManager users={users} updateUser={updateUser} deleteUser={deleteUser} signup={signup} refreshUsers={refreshUsers} />;
  if (active === 'applications') return <ApplicationsManager applications={applications} updateApp={(id, patch) => {
    const all = db.getApplications();
    const idx = all.findIndex((a) => a.id === id);
    if (idx >= 0) { all[idx] = { ...all[idx], ...patch }; db.setApplications(all); }
  }} />;
  if (active === 'payments') return <PaymentsManager payments={payments} members={members} settings={settings} />;
  if (active === 'complaints') return <ComplaintsManager complaints={complaints} />;
  if (active === 'settings') return <SettingsPanel />;
  if (active === 'logs') return <LogsPanel logs={logs} />;
  if (active === 'reports') return <ReportsPanel members={members} applications={applications} payments={payments} />;

  return null;
}

/* ---------- Members ---------- */
function MembersManager({ members, updateUser, deleteUser, signup, refreshUsers, settings }: any) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [showAdd, setShowAdd] = useState(false);
  const [viewing, setViewing] = useState<User | null>(null);
  const [editing, setEditing] = useState<User | null>(null);

  const filtered = members.filter((m: User) => {
    const q = search.toLowerCase();
    const matchesSearch = !q || m.fullName.toLowerCase().includes(q) || (m.staffId || '').toLowerCase().includes(q) || m.email.toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'All' || m.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const [newMember, setNewMember] = useState<Partial<User>>({
    fullName: '', email: '', password: 'member123', contact: '',
    staffId: '', ssnit: '', currentStation: '', school: '',
    gender: 'Male', maritalStatus: 'Single',
    joinDate: new Date().toISOString().slice(0, 10), status: 'Active',
    monthlyDue: settings.monthlyDue, totalContributions: 0,
  });

  const addMember = (e: React.FormEvent) => {
    e.preventDefault();
    const err = signup(newMember);
    if (!err) {
      setShowAdd(false); refreshUsers();
      setNewMember({ ...newMember, fullName: '', email: '', contact: '', staffId: '' });
    }
  };

  const pendingCount = members.filter((m: User) => m.status === 'Pending').length;

  return (
    <div className="space-y-6">
      {/* Pending Registrations Banner */}
      {pendingCount > 0 && (
        <Card className="!bg-gradient-to-br from-amber-50 to-amber-100/50 !border-amber-200">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 text-white flex items-center justify-center shadow-lg shadow-amber-500/30 shrink-0">
                <UserPlus size={28} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-amber-900 tracking-tight">
                  {pendingCount} New Registration{pendingCount !== 1 ? 's' : ''} Pending Review
                </h3>
                <p className="text-sm text-amber-700 mt-1">
                  New member{pendingCount !== 1 ? 's' : ''} waiting for admin approval to access the portal
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              {members.filter((m: User) => m.status === 'Pending').slice(0, 4).map((m: User) => (
                <div key={m.id} className="flex items-center gap-2 bg-white p-2 rounded-2xl shadow-sm border border-amber-200 min-w-[300px]">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                    {m.fullName.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">{m.fullName}</p>
                    <p className="text-[10px] text-slate-500 truncate">{m.email}</p>
                  </div>
                  <button
                    onClick={() => {
                      updateUser(m.id, { status: 'Active' });
                      logActivity('Admin', 'Approved member registration', m.fullName);
                    }}
                    className="px-2.5 py-1.5 text-[10px] font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition shrink-0"
                  >
                    ✓ Approve
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Reject ${m.fullName}?`)) {
                        updateUser(m.id, { status: 'Dismissed' });
                        logActivity('Admin', 'Rejected member registration', m.fullName);
                      }
                    }}
                    className="px-2.5 py-1.5 text-[10px] font-bold rounded-xl bg-rose-600 hover:bg-rose-700 text-white transition shrink-0"
                  >
                    ✗ Reject
                  </button>
                </div>
              ))}
            </div>
          </div>
        </Card>
      )}

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-xl font-bold text-slate-900 tracking-tight">Member Management</h3>
            <p className="text-sm text-slate-500 mt-1">
              <span className="font-bold text-emerald-700">{members.length}</span> total members
              {pendingCount > 0 && <> · <span className="font-bold text-amber-600">{pendingCount} pending approval</span></>}
              · <span className="font-bold">{filtered.length}</span> shown
            </p>
          </div>
          <Button onClick={() => setShowAdd(true)} size="lg">
            <UserPlus size={18} /> Enroll Member
          </Button>
        </div>

        <div className="flex flex-wrap gap-3 items-center mb-4">
          <div className="relative flex-1 min-w-[240px]">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              className="w-full pl-12 pr-4 py-3 text-sm border border-slate-200 rounded-2xl bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
              placeholder="Search by name, staff ID or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select
            label=""
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: 'All', label: 'All Statuses' },
              { value: 'Pending', label: '⏳ Pending' },
              { value: 'Active', label: '✓ Active' },
              { value: 'Retired', label: 'Retired' },
              { value: 'Transferred', label: 'Transferred' },
              { value: 'Dismissed', label: 'Dismissed' },
            ]}
          />
          <Button variant="secondary" onClick={() => exportMembersCSV(filtered)}>
            <Download size={16} /> Export CSV
          </Button>
        </div>

        {filtered.length === 0 ? (
          <EmptyState message="No members match your filter." title="No results" />
        ) : (
          <div className="overflow-x-auto -mx-6">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-y border-slate-100">
                  {['Member', 'Staff ID', 'Station/School', 'Status', 'Contrib.', 'Maturity', 'Actions'].map((h) => (
                    <th key={h} className="text-left px-6 py-3.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((m: User) => {
                  const paid = db.getPayments().filter((p) => p.memberId === m.id).length;
                  const mature = paid >= settings.maturityMonths;
                  const total = db.getPayments().filter((p) => p.memberId === m.id).reduce((s, p) => s + p.amount, 0);
                  return (
                    <tr key={m.id} className="hover:bg-emerald-50/30">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center font-bold shadow-md">
                            {m.fullName.charAt(0)}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900">{m.fullName}</p>
                            <p className="text-xs text-slate-500">{m.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-700">{m.staffId || '—'}</td>
                      <td className="px-6 py-4 text-slate-700 text-sm">{m.school || m.currentStation || '—'}</td>
                       <td className="px-6 py-4">
                         <Badge color={
                           m.status === 'Active' ? 'green' :
                           m.status === 'Pending' ? 'amber' :
                           m.status === 'Retired' ? 'blue' :
                           m.status === 'Transferred' ? 'yellow' : 'red'
                         }>
                           {m.status === 'Pending' && <Clock size={10} />}
                           {m.status}
                         </Badge>
                       </td>
                       <td className="px-6 py-4 font-bold text-slate-900">{ghc(total)}</td>
                       <td className="px-6 py-4">
                         <Badge color={mature ? 'green' : 'amber'}>{mature ? 'Mature' : `${paid}/${settings.maturityMonths}`}</Badge>
                       </td>
                       <td className="px-6 py-4">
                         <div className="flex gap-1 flex-wrap">
                           <ActionButton onClick={() => setViewing(m)}>View</ActionButton>
                           <ActionButton onClick={() => setEditing(m)}>Edit</ActionButton>
                           {m.status === 'Pending' && (
                             <>
                               <ActionButton variant="primary" onClick={() => {
                                 updateUser(m.id, { status: 'Active' });
                                 logActivity('Admin', 'Approved member registration', m.fullName);
                               }}>
                                 <CheckCircle2 size={12} /> Approve
                               </ActionButton>
                               <ActionButton variant="danger" onClick={() => {
                                 if (confirm(`Reject registration for ${m.fullName}?`)) {
                                   updateUser(m.id, { status: 'Dismissed' });
                                   logActivity('Admin', 'Rejected member registration', m.fullName);
                                 }
                               }}>
                                 <XCircle size={12} /> Reject
                               </ActionButton>
                             </>
                           )}
                           {m.status !== 'Pending' && (
                             <ActionButton variant="danger" onClick={() => { if (confirm(`Delete ${m.fullName}?`)) deleteUser(m.id); }}>
                               <Trash2 size={12} />
                             </ActionButton>
                           )}
                         </div>
                       </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Enroll New Member" size="lg" icon={<UserPlus size={20} />}>
        <form onSubmit={addMember} className="space-y-4 max-h-[65vh] overflow-y-auto pr-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Full Name" value={newMember.fullName || ''} onChange={(e) => setNewMember({ ...newMember, fullName: e.target.value })} required />
            <Input label="Email" type="email" value={newMember.email || ''} onChange={(e) => setNewMember({ ...newMember, email: e.target.value })} required />
            <Input label="Contact" value={newMember.contact || ''} onChange={(e) => setNewMember({ ...newMember, contact: e.target.value })} required />
            <Input label="Password" value={newMember.password || ''} onChange={(e) => setNewMember({ ...newMember, password: e.target.value })} required />
            <Input label="Staff ID" value={newMember.staffId || ''} onChange={(e) => setNewMember({ ...newMember, staffId: e.target.value })} />
            <Input label="SSNIT" value={newMember.ssnit || ''} onChange={(e) => setNewMember({ ...newMember, ssnit: e.target.value })} />
            <Input label="Station / School" value={newMember.school || ''} onChange={(e) => setNewMember({ ...newMember, school: e.target.value, currentStation: e.target.value })} required />
            <Select label="Status" value={newMember.status || 'Active'} onChange={(e) => setNewMember({ ...newMember, status: e.target.value as MemberStatus })}
              options={[{ value: 'Active', label: 'Active' }, { value: 'Pending', label: '⏳ Pending' }, { value: 'Retired', label: 'Retired' }, { value: 'Transferred', label: 'Transferred' }, { value: 'Dismissed', label: 'Dismissed' }]} />
            <Input label="Join Date" type="date" value={newMember.joinDate || ''} onChange={(e) => setNewMember({ ...newMember, joinDate: e.target.value })} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setShowAdd(false)}>Cancel</Button>
            <Button type="submit" size="lg">Enroll Member <ArrowUpRight size={16} /></Button>
          </div>
        </form>
      </Modal>

      <Modal open={!!viewing} onClose={() => setViewing(null)} title="Member Profile" size="lg" icon={<UserIcon size={20} />}>
        {viewing && <MemberProfileView member={viewing} />}
      </Modal>

      <Modal open={!!editing} onClose={() => setEditing(null)} title="Edit Member" size="lg" icon={<UserIcon size={20} />}>
        {editing && <MemberEditor member={editing} onSave={(patch) => { updateUser(editing.id, patch); setEditing(null); }} />}
      </Modal>
    </div>
  );
}

function MemberProfileView({ member }: { member: User }) {
  const payments = db.getPayments().filter((p) => p.memberId === member.id);
  const apps = db.getApplications().filter((a) => a.memberId === member.id);
  const total = payments.reduce((s, p) => s + p.amount, 0);
  return (
    <div className="space-y-6">
      {/* Profile header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 to-teal-800 p-6 text-white">
        <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10" />
        <div className="relative flex items-center gap-4 flex-wrap">
          <div className="w-20 h-20 rounded-3xl bg-white/15 backdrop-blur border border-white/20 flex items-center justify-center font-bold text-4xl shadow-xl">
            {member.fullName.charAt(0)}
          </div>
          <div className="flex-1">
            <h3 className="text-2xl font-bold tracking-tight">{member.fullName}</h3>
            <p className="text-emerald-200 text-sm mt-1">{member.email}</p>
            <div className="flex gap-2 mt-3 flex-wrap">
              <Badge color="green" className="!bg-white/15 !text-white !border !border-white/20">{member.status}</Badge>
              {member.staffId && <Badge color="green" className="!bg-white/15 !text-white !border !border-white/20">ID: {member.staffId}</Badge>}
              {member.hasReceivedBenefits && <Badge color="green" className="!bg-white/15 !text-white !border !border-white/20">Prior Benefits</Badge>}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="p-4 rounded-2xl bg-slate-50 text-center">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Contributions</p>
          <p className="text-xl font-bold text-slate-900 mt-1">{ghc(total)}</p>
        </div>
        <div className="p-4 rounded-2xl bg-slate-50 text-center">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Payments</p>
          <p className="text-xl font-bold text-slate-900 mt-1">{payments.length}</p>
        </div>
        <div className="p-4 rounded-2xl bg-slate-50 text-center">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Applications</p>
          <p className="text-xl font-bold text-slate-900 mt-1">{apps.length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
        <Field label="Staff ID" value={member.staffId} />
        <Field label="SSNIT" value={member.ssnit} />
        <Field label="Regd. No." value={member.regdNo} />
        <Field label="Gender" value={member.gender} />
        <Field label="Marital Status" value={member.maritalStatus} />
        <Field label="Date of Birth" value={member.dateOfBirth} />
        <Field label="Nationality" value={member.nationality} />
        <Field label="Place of Birth" value={member.placeOfBirth} />
         <Field label="Station / School" value={member.school || member.currentStation} />
        <Field label="Next of Kin" value={member.nextOfKin} />
        <Field label="Next of Kin Contact" value={member.nextOfKinContact} />
        <Field label="Join Date" value={member.joinDate} />
        <Field label="Contact" value={member.contact} />
      </div>

      {member.children && member.children.length > 0 && (
        <div>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Children</p>
          <div className="space-y-2">
            {member.children.map((c, i) => (
              <div key={i} className="flex justify-between p-3 bg-slate-50 rounded-2xl">
                <span className="font-semibold text-slate-800">{c.name}</span>
                <span className="text-slate-500 text-sm">{c.dob}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {member.beneficiaries && (
        <div>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Beneficiaries</p>
          <div className="space-y-2">
            {[
              { label: 'Father', value: member.beneficiaries.father },
              { label: 'Mother', value: member.beneficiaries.mother },
              { label: 'Spouse', value: member.beneficiaries.spouse },
            ].map((b, i) => (
              <div key={i} className="flex justify-between p-3 bg-slate-50 rounded-2xl">
                <span className="font-semibold text-slate-800">{b.label}</span>
                <span className="text-slate-600 text-sm">{b.value || '—'}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, value }: { label: string; value?: string }) {
  return (
    <div>
      <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">{label}</p>
      <p className="text-sm font-semibold text-slate-800 mt-1">{value || '—'}</p>
    </div>
  );
}

function MemberEditor({ member, onSave }: { member: User; onSave: (patch: Partial<User>) => void }) {
  const [form, setForm] = useState<Partial<User>>({ ...member });
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(form); }} className="space-y-4 max-h-[65vh] overflow-y-auto pr-2">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input label="Full Name" value={form.fullName || ''} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
        <Input label="Email" value={form.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <Input label="Contact" value={form.contact || ''} onChange={(e) => setForm({ ...form, contact: e.target.value })} />
        <Input label="Staff ID" value={form.staffId || ''} onChange={(e) => setForm({ ...form, staffId: e.target.value })} />
        <Input label="SSNIT" value={form.ssnit || ''} onChange={(e) => setForm({ ...form, ssnit: e.target.value })} />
         <Input label="Station / School" value={form.school || ''} onChange={(e) => setForm({ ...form, school: e.target.value, currentStation: e.target.value })} required />
        <Select label="Status" value={form.status || 'Active'} onChange={(e) => setForm({ ...form, status: e.target.value as MemberStatus })}
          options={[{ value: 'Active', label: 'Active' }, { value: 'Retired', label: 'Retired' }, { value: 'Transferred', label: 'Transferred' }, { value: 'Dismissed', label: 'Dismissed' }]} />
        <Select label="Has Received Benefits" value={form.hasReceivedBenefits ? 'yes' : 'no'} onChange={(e) => setForm({ ...form, hasReceivedBenefits: e.target.value === 'yes' })}
          options={[{ value: 'no', label: 'No' }, { value: 'yes', label: 'Yes' }]} />
        <Input label="Total Contributions" type="number" value={String(form.totalContributions || 0)} onChange={(e) => setForm({ ...form, totalContributions: Number(e.target.value) })} />
        <Input label="Monthly Due" type="number" value={String(form.monthlyDue || db.getSettings().monthlyDue)} onChange={(e) => setForm({ ...form, monthlyDue: Number(e.target.value) })} />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <Button type="submit" size="lg">Save Changes <ArrowUpRight size={16} /></Button>
      </div>
    </form>
  );
}

function exportMembersCSV(members: User[]) {
  const headers = ['Name', 'Email', 'Contact', 'Staff ID', 'SSNIT', 'School', 'Status', 'Join Date'];
  const rows = members.map((m) => [m.fullName, m.email, m.contact, m.staffId || '', m.ssnit || '', m.school || '', m.status || '', m.joinDate || '']);
  const csv = [headers, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `members_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
}

/* ---------- Admins ---------- */
function AdminsManager({ users, updateUser, deleteUser, signup, refreshUsers }: any) {
  const admins = users.filter((u: User) => u.role === 'admin' || u.role === 'superadmin');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ fullName: '', email: '', password: 'admin123', contact: '', role: 'admin' });

  const addAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    const err = signup({ ...form, status: 'Active' });
    if (!err) {
      const all = db.getUsers();
      const idx = all.findIndex((u) => u.email.toLowerCase() === form.email.toLowerCase());
      if (idx >= 0) { all[idx].role = form.role as any; db.setUsers(all); }
      refreshUsers();
      setShowAdd(false);
      setForm({ ...form, fullName: '', email: '', contact: '' });
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-xl font-bold text-slate-900 tracking-tight">Admin Management</h3>
            <p className="text-sm text-slate-500 mt-1">Onboard and manage system administrators</p>
          </div>
          <Button onClick={() => setShowAdd(true)} size="lg">
            <Shield size={18} /> Onboard Admin
          </Button>
        </div>

        {admins.length === 0 ? (
          <EmptyState message="No admins yet." />
        ) : (
          <div className="space-y-3">
            {admins.map((a: User) => (
              <div key={a.id} className="p-5 rounded-3xl border border-slate-100 hover:border-emerald-200 hover:bg-emerald-50/30 transition flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 text-white flex items-center justify-center font-bold text-xl shadow-lg">
                    {a.fullName.charAt(0)}
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 text-lg">{a.fullName}</p>
                    <p className="text-sm text-slate-500">{a.email} • {a.contact}</p>
                    <div className="flex gap-2 mt-2">
                      <Badge color={a.role === 'superadmin' ? 'purple' : 'blue'}>{a.role}</Badge>
                      <Badge color="green">{a.status || 'Active'}</Badge>
                    </div>
                  </div>
                </div>
                {a.role === 'admin' && (
                  <div className="flex gap-2">
                    <ActionButton onClick={() => { if (confirm(`Demote ${a.fullName} to regular member?`)) updateUser(a.id, { role: 'member' }); }}>Demote to Member</ActionButton>
                    <ActionButton variant="danger" onClick={() => { if (confirm(`Delete ${a.fullName}?`)) deleteUser(a.id); }}>
                      <Trash2 size={14} /> Delete
                    </ActionButton>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Onboard New Admin" size="md" icon={<Shield size={20} />}>
        <form onSubmit={addAdmin} className="space-y-4">
          <Input label="Full Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <Input label="Contact" value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} required />
          <Input label="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          <Select label="Role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}
            options={[{ value: 'admin', label: 'System Admin' }, { value: 'superadmin', label: 'Super Admin' }]} />
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setShowAdd(false)}>Cancel</Button>
            <Button type="submit" size="lg">Onboard Admin <ArrowUpRight size={16} /></Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

/* ---------- Applications ---------- */
function ApplicationsManager({ applications, updateApp }: { applications: BenefitApplication[]; updateApp: (id: string, patch: Partial<BenefitApplication>) => void }) {
  const [filter, setFilter] = useState('All');
  const [viewing, setViewing] = useState<BenefitApplication | null>(null);
  const [note, setNote] = useState('');

  const filtered =
    filter === 'All' ? applications :
    filter === 'Pending Disbursement' ? applications.filter((a) => a.status === 'Approved' && a.disbursementStatus !== 'Disbursed') :
    filter === 'Disbursed' ? applications.filter((a) => a.disbursementStatus === 'Disbursed') :
    applications.filter((a) => a.status === filter);

  const decide = (id: string, status: 'Approved' | 'Rejected') => {
    const patch: Partial<BenefitApplication> = {
      status, reviewNote: note, reviewedAt: new Date().toISOString(), reviewedBy: 'admin',
    };
    if (status === 'Approved') {
      patch.disbursementStatus = 'Pending Disbursement';
    } else {
      patch.disbursementStatus = 'Not Applicable';
    }
    updateApp(id, patch);
    const app = applications.find((a) => a.id === id);
    logActivity('Admin', `${status} benefit application`, `${app?.memberName} - ${app?.type}`);
    setViewing(null); setNote('');
  };

  const confirmDisbursement = (id: string, disbursementNote: string) => {
    updateApp(id, {
      disbursementStatus: 'Disbursed',
      disbursedAt: new Date().toISOString(),
      disbursedBy: 'admin',
      disbursementNote,
    });
    const app = applications.find((a) => a.id === id);
    logActivity('Admin', `Confirmed disbursement of benefit`, `${app?.memberName} - ${app?.type} - ${ghc(app?.amount || 0)}`);
    setDisbursing(null);
    setDisbursementNote('');
  };

  const [disbursing, setDisbursing] = useState<BenefitApplication | null>(null);
  const [disbursementNote, setDisbursementNote] = useState('');

  const downloadDocument = (a: BenefitApplication) => {
    // In our implementation, we store the Data URL in disbursementNote for the demo
    const dataUrl = a.disbursementNote;
    if (!dataUrl) {
      alert('ERROR: ACTUAL FILE CONTENT NOT FOUND FOR THIS DEMO RECORD.');
      return;
    }
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `GESHWWA_${a.type.replace(/\s+/g, '_')}_${a.memberName.replace(/\s+/g, '_')}_${a.documentUrl || 'DOCUMENT'}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    logActivity('Admin', 'Downloaded supporting document', `${a.memberName} - ${a.type}`);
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
       <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
         <div className="bg-white rounded-3xl p-5 shadow-[0_2px_20px_rgba(15,76,59,0.06)] border border-emerald-50/60">
           <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total</p>
           <p className="text-3xl font-bold text-slate-900 mt-2 tracking-tight">{applications.length}</p>
           <p className="text-xs text-slate-500 mt-1">applications</p>
         </div>
         <div className="bg-gradient-to-br from-amber-50 to-amber-100/50 rounded-3xl p-5 border border-amber-200/60">
           <p className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">Pending</p>
           <p className="text-3xl font-bold text-amber-800 mt-2 tracking-tight">{applications.filter((a) => a.status === 'Pending').length}</p>
           <p className="text-xs text-amber-600 mt-1">needs review</p>
         </div>
         <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-3xl p-5 border border-blue-200/60">
           <p className="text-[11px] font-bold text-blue-700 uppercase tracking-wider">Pending Disbursement</p>
           <p className="text-3xl font-bold text-blue-800 mt-2 tracking-tight">{applications.filter((a) => a.status === 'Approved' && a.disbursementStatus !== 'Disbursed').length}</p>
           <p className="text-xs text-blue-600 mt-1">{ghc(applications.filter((a) => a.status === 'Approved' && a.disbursementStatus !== 'Disbursed').reduce((s, a) => s + a.amount, 0))}</p>
         </div>
         <div className="bg-gradient-to-br from-emerald-50 to-teal-100/50 rounded-3xl p-5 border border-emerald-200/60">
           <p className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">Approved</p>
           <p className="text-3xl font-bold text-emerald-800 mt-2 tracking-tight">{applications.filter((a) => a.status === 'Approved').length}</p>
           <p className="text-xs text-emerald-600 mt-1">{ghc(applications.filter((a) => a.status === 'Approved').reduce((s, a) => s + a.amount, 0))}</p>
         </div>
         <div className="bg-gradient-to-br from-rose-50 to-rose-100/50 rounded-3xl p-5 border border-rose-200/60">
           <p className="text-[11px] font-bold text-rose-700 uppercase tracking-wider">Rejected</p>
           <p className="text-3xl font-bold text-rose-800 mt-2 tracking-tight">{applications.filter((a) => a.status === 'Rejected').length}</p>
           <p className="text-xs text-rose-600 mt-1">not approved</p>
         </div>
       </div>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-xl font-bold text-slate-900 tracking-tight">All Applications</h3>
            <p className="text-sm text-slate-500 mt-1">Review benefit requests and download supporting documents</p>
          </div>
           <div className="flex gap-2 flex-wrap">
             {['All', 'Pending', 'Pending Disbursement', 'Disbursed', 'Approved', 'Rejected'].map((s) => (
               <Chip key={s} active={filter === s} onClick={() => setFilter(s)}>{s}</Chip>
             ))}
           </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState message="No applications to display." title="Nothing here" icon={<Heart size={36} />} />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((a) => {
              const style = benefitStyles[a.type] || benefitStyles['Marriage'];
              return (
                <div
                  key={a.id}
                  className="group relative bg-white rounded-3xl p-6 border border-slate-100 hover:border-emerald-200 hover:shadow-[0_8px_30px_rgba(15,76,59,0.1)] transition-all cursor-pointer"
                  onClick={() => { setViewing(a); setNote(a.reviewNote || ''); }}
                >
                   <div className="absolute top-4 right-4 flex flex-col gap-1 items-end">
                      <Badge color={a.status === 'Approved' ? 'green' : a.status === 'Rejected' ? 'red' : 'amber'}>
                        {a.status === 'Pending' && <Clock size={10} />}
                        {a.status === 'Approved' && <CheckCircle2 size={10} />}
                        {a.status === 'Rejected' && <XCircle size={10} />}
                        {a.status}
                      </Badge>
                      {a.autoRejected && (
                        <Badge color="red" className="!bg-rose-100 !text-rose-700">
                          🔒 System Rejected
                        </Badge>
                      )}
                      {a.status === 'Approved' && a.disbursementStatus !== 'Disbursed' && (
                        <Badge color="blue" className="!bg-blue-100 !text-blue-700">
                          💰 Pending Disbursement
                        </Badge>
                      )}
                      {a.disbursementStatus === 'Disbursed' && (
                        <Badge color="green" className="!bg-emerald-100 !text-emerald-700">
                          ✓ Disbursed
                        </Badge>
                      )}
                    </div>

                  <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-2xl ${style.bg} ring-1 ${style.ring} mb-4`}>
                    <span className="text-lg">{style.icon}</span>
                    <span className={`text-xs font-bold ${style.color}`}>{a.type}</span>
                  </div>

                  <p className="text-3xl font-bold text-slate-900 tracking-tight">{ghc(a.amount)}</p>

                  <div className="mt-4 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center font-bold text-sm shadow-md">
                      {a.memberName.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">{a.memberName}</p>
                      <p className="text-xs text-slate-500">{formatDate(a.createdAt)}</p>
                    </div>
                  </div>

                  {a.documentUrl && (
                    <div className="mt-4 flex items-center gap-2 p-3 bg-blue-50 rounded-2xl border border-blue-100">
                      <FileText size={16} className="text-blue-700 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-bold text-blue-700 uppercase tracking-wider">Document attached</p>
                        <p className="text-xs text-blue-800 truncate">{a.documentUrl}</p>
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); downloadDocument(a); }}
                        className="shrink-0 px-3 py-1.5 text-xs font-bold rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition"
                      >
                        <Download size={12} className="inline mr-1" /> Get
                      </button>
                    </div>
                  )}

                  <div className="mt-4 flex items-center justify-between text-xs text-slate-400 font-semibold group-hover:text-emerald-700 transition">
                    <span>Click to review</span>
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

       {/* Review Modal */}
       <Modal open={!!viewing} onClose={() => setViewing(null)} title="Application Review" size="lg" icon={<FileText size={20} />}>
         {viewing && (
           <div className="space-y-6">
             {/* Summary */}
             <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 via-emerald-800 to-teal-900 p-8 text-white">
               <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10" />
               <div className="absolute bottom-0 right-8 w-24 h-24 rounded-full bg-amber-400/20 blur-2xl" />
               <div className="relative flex items-start justify-between flex-wrap gap-4">
                 <div>
                   <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur text-xs font-bold mb-4">
                     <span className="text-base">{(benefitStyles[viewing.type] || benefitStyles['Marriage']).icon}</span>
                     {viewing.type}
                   </div>
                   <p className="text-[11px] font-bold text-emerald-200 uppercase tracking-wider">Amount Requested</p>
                   <p className="text-5xl font-bold mt-2 tracking-tight">{ghc(viewing.amount)}</p>
                 </div>
                 <div className="text-right">
                   <p className="text-sm font-bold text-white">{viewing.memberName}</p>
                   <p className="text-xs text-emerald-200 mt-1">Submitted {formatDate(viewing.createdAt)}</p>
                   <div className="mt-3">
                     <Badge color={viewing.status === 'Approved' ? 'green' : viewing.status === 'Rejected' ? 'red' : 'amber'} className="!bg-white/15 !text-white !border !border-white/20">
                       {viewing.status}
                     </Badge>
                   </div>
                 </div>
               </div>
             </div>

             {/* Description */}
             <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
               <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Member's Explanation</p>
               <p className="text-sm text-slate-700 leading-relaxed">{viewing.description || 'No description provided by member.'}</p>
             </div>

             {/* Document Download Section */}
             <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-3xl border border-blue-200">
               <div className="flex items-start gap-4 flex-wrap">
                 <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-600/30 shrink-0">
                   <FileText size={28} />
                 </div>
                 <div className="flex-1 min-w-0">
                   <p className="text-xs font-bold text-blue-700 uppercase tracking-wider">Supporting Document</p>
                   {viewing.documentUrl ? (
                     <>
                       <p className="text-lg font-bold text-blue-900 mt-1 truncate">{viewing.documentUrl}</p>
                       <p className="text-sm text-blue-700 mt-1">Attached by member — {viewing.memberName}</p>
                       <p className="text-xs text-blue-600 mt-2">Download and review to inform your approval decision</p>
                     </>
                   ) : (
                     <>
                       <p className="text-lg font-bold text-slate-700 mt-1">No document attached</p>
                       <p className="text-sm text-blue-700 mt-1">Member did not attach a supporting document</p>
                     </>
                   )}
                 </div>
                 <div className="flex flex-col gap-2 w-full sm:w-auto">
                   {viewing.documentUrl && (
                     <>
                       <Button size="lg" onClick={() => downloadDocument(viewing)}>
                         <Download size={18} /> Download Document
                       </Button>
                       <p className="text-[10px] text-blue-600 text-center font-semibold">For officer review</p>
                     </>
                   )}
                 </div>
               </div>
             </div>

             {/* Review Note */}
             <div>
               <Textarea label="Reviewer's Note / Reason (shared with member)" rows={4} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Provide a reason for your decision — this will be visible to the member..." />
             </div>

              {/* Auto-reject notice */}
              {viewing.autoRejected && (
                <div className="p-5 bg-rose-50 border-2 border-rose-200 rounded-3xl flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                    <XCircle size={24} />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-rose-800 text-base">🔒 System Auto-Rejected — Admin Cannot Approve</p>
                    <p className="text-sm text-rose-700 mt-2">
                      {viewing.autoRejectReason || 'This application was automatically rejected by the system.'}
                    </p>
                    <p className="text-xs text-rose-600 mt-2 font-semibold">
                      Reason: Member's contributions had not met the minimum maturity threshold at the time of application.
                    </p>
                  </div>
                </div>
              )}

              {/* Disbursement section for approved applications */}
              {viewing.status === 'Approved' && viewing.disbursementStatus !== 'Disbursed' && (
                <div className="p-5 bg-blue-50 border-2 border-blue-200 rounded-3xl flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                    <Wallet size={24} />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-blue-800 text-base">💰 Approved — Pending Disbursement</p>
                    <p className="text-sm text-blue-700 mt-1">
                      This application has been approved. Confirm disbursement of <span className="font-bold">{ghc(viewing.amount)}</span> to {viewing.memberName}.
                    </p>
                  </div>
                  <Button size="lg" onClick={() => { setDisbursing(viewing); setDisbursementNote(''); }}>
                    <CheckCircle2 size={18} /> Confirm Disbursement
                  </Button>
                </div>
              )}

              {viewing.disbursementStatus === 'Disbursed' && (
                <div className="p-5 bg-emerald-50 border-2 border-emerald-200 rounded-3xl flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <CheckCircle2 size={24} />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-emerald-800 text-base">✓ Funds Disbursed</p>
                    <p className="text-sm text-emerald-700 mt-1">
                      {ghc(viewing.amount)} disbursed to {viewing.memberName} on {viewing.disbursedAt ? formatDate(viewing.disbursedAt) : '—'}
                    </p>
                    {viewing.disbursementNote && (
                      <p className="text-xs text-emerald-600 mt-2">Note: {viewing.disbursementNote}</p>
                    )}
                  </div>
                </div>
              )}

              {/* Decision Buttons */}
             <div className="flex flex-col sm:flex-row justify-end gap-3 pt-2 border-t border-slate-100">
               <Button variant="secondary" onClick={() => setViewing(null)}>Close</Button>
               {viewing.status === 'Pending' && !viewing.autoRejected && (
                 <>
                   <Button variant="danger" size="lg" onClick={() => decide(viewing.id, 'Rejected')}>
                     <XCircle size={18} /> Reject Application
                   </Button>
                   <Button size="lg" onClick={() => decide(viewing.id, 'Approved')}>
                     <CheckCircle2 size={18} /> Approve
                   </Button>
                 </>
               )}
             </div>
           </div>
         )}
       </Modal>

       {/* Disbursement Modal */}
       <Modal open={!!disbursing} onClose={() => setDisbursing(null)} title="Confirm Disbursement" size="md" icon={<Banknote size={20} />}>
         {disbursing && (
           <div className="space-y-5">
             <div className="p-6 bg-gradient-to-br from-emerald-700 to-teal-800 rounded-3xl text-white">
               <p className="text-xs font-bold text-emerald-200 uppercase tracking-wider">Amount to Disburse</p>
               <p className="text-4xl font-bold mt-2 tracking-tight">{ghc(disbursing.amount)}</p>
               <p className="text-sm text-emerald-200 mt-2">Benefit: {disbursing.type}</p>
               <p className="text-sm text-emerald-200">Member: {disbursing.memberName}</p>
             </div>

             <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
               <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Disbursement Details</p>
               <div className="space-y-2 text-sm">
                 <div className="flex justify-between">
                   <span className="text-slate-600">Application ID</span>
                   <span className="font-bold text-slate-800">{disbursing.id.slice(0, 12)}...</span>
                 </div>
                 <div className="flex justify-between">
                   <span className="text-slate-600">Member</span>
                   <span className="font-bold text-slate-800">{disbursing.memberName}</span>
                 </div>
                 <div className="flex justify-between">
                   <span className="text-slate-600">Benefit Type</span>
                   <span className="font-bold text-slate-800">{disbursing.type}</span>
                 </div>
                 <div className="flex justify-between">
                   <span className="text-slate-600">Amount</span>
                   <span className="font-bold text-emerald-700">{ghc(disbursing.amount)}</span>
                 </div>
                 <div className="flex justify-between">
                   <span className="text-slate-600">Date</span>
                   <span className="font-bold text-slate-800">{formatDate(new Date().toISOString())}</span>
                 </div>
               </div>
             </div>

             <Textarea
               label="Disbursement Note / Reference (optional)"
               rows={3}
               value={disbursementNote}
               onChange={(e) => setDisbursementNote(e.target.value)}
               placeholder="Payment reference, cheque number, or any notes about this disbursement..."
             />

             <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl">
               <p className="text-sm text-amber-800 font-semibold flex items-start gap-2">
                 <AlertTriangle size={18} className="shrink-0 mt-0.5" />
                 <span>
                   Confirming disbursement records this payment as complete. This action cannot be undone and will be reflected in all reports.
                 </span>
               </p>
             </div>

             <div className="flex flex-col sm:flex-row justify-end gap-3 pt-2 border-t border-slate-100">
               <Button variant="secondary" onClick={() => setDisbursing(null)}>Cancel</Button>
               <Button size="lg" onClick={() => confirmDisbursement(disbursing.id, disbursementNote)}>
                 <CheckCircle2 size={18} /> Confirm & Record Disbursement
               </Button>
             </div>
           </div>
         )}
       </Modal>
    </div>
  );
}

/* ---------- Payments ---------- */
function PaymentsManager({ payments, members, settings }: { payments: Payment[]; members: User[]; settings: Settings }) {
  const [tab, setTab] = useState<'ledger' | 'import' | 'add'>('ledger');
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [memberId, setMemberId] = useState('');
  const [amount, setAmount] = useState(settings.monthlyDue);
  const [importText, setImportText] = useState('');
  const [importResult, setImportResult] = useState<string | null>(null);

  const addPayment = () => {
    if (!memberId || !month) return;
    const member = members.find((m) => m.id === memberId);
    if (!member) return;
    const all = db.getPayments();
    all.unshift({
      id: uid(), memberId, memberName: member.fullName,
      month, amount, source: 'manual', note: 'Manual entry',
      createdAt: new Date().toISOString(),
    });
    db.setPayments(all);
    logActivity('Admin', 'Recorded manual payment', `${member.fullName} - ${month}: ${ghc(amount)}`);
    setAmount(settings.monthlyDue);
  };

  const processImport = () => {
    const lines = importText.trim().split('\n').filter((l) => l.trim());
    if (lines.length < 2) { setImportResult('Please paste CSV data with header (staffId,month,amount).'); return; }
    let imported = 0, skipped = 0;
    const all = db.getPayments();
    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(',').map((p) => p.trim());
      if (parts.length < 3) { skipped++; continue; }
      const [staffId, m, amt] = parts;
      const member = members.find((x) => (x.staffId || '').toLowerCase() === staffId.toLowerCase());
      if (!member) { skipped++; continue; }
      all.unshift({
        id: uid(), memberId: member.id, memberName: member.fullName,
        month: m, amount: Number(amt) || settings.monthlyDue,
        source: 'deducted', note: 'Broadsheet import',
        createdAt: new Date().toISOString(),
      });
      imported++;
    }
    db.setPayments(all);
    logActivity('Admin', `Imported broadsheet`, `${imported} payments, ${skipped} skipped`);
    setImportResult(`✓ Imported ${imported} payments. ${skipped} rows skipped.`);
    setImportText('');
  };

  const total = payments.reduce((s, p) => s + p.amount, 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard label="Total Payments" value={payments.length} icon={<CreditCard size={22} />} color="emerald" />
        <StatCard label="Total Amount" value={ghc(total)} icon={<Wallet size={22} />} color="blue" />
        <StatCard label="Active Members" value={members.filter((m) => m.status === 'Active').length} icon={<Users size={22} />} color="purple" />
        <StatCard label="Monthly Due" value={ghc(settings.monthlyDue)} icon={<SettingsIcon size={22} />} color="amber" />
      </div>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-xl font-bold text-slate-900 tracking-tight">Payments & Dues</h3>
            <p className="text-sm text-slate-500 mt-1">Manage monthly contributions and import broadsheets</p>
          </div>
          <div className="flex gap-2">
            <Chip active={tab === 'ledger'} onClick={() => setTab('ledger')}>Ledger</Chip>
            <Chip active={tab === 'import'} onClick={() => setTab('import')}>Import Broadsheet</Chip>
            <Chip active={tab === 'add'} onClick={() => setTab('add')}>Manual Entry</Chip>
          </div>
        </div>

        {tab === 'ledger' && (
          <>
            <div className="flex items-center justify-between mb-4 px-2">
              <p className="text-sm text-slate-500">Showing <span className="font-bold text-slate-900">{payments.length}</span> payment records</p>
              <Button variant="secondary" onClick={() => exportPaymentsCSV(payments)}><Download size={16} /> Export</Button>
            </div>
            {payments.length === 0 ? (
              <EmptyState message="No payments recorded. Import a broadsheet or add manually." title="No records" />
            ) : (
              <Table headers={['Month', 'Member', 'Staff ID', 'Amount', 'Source', 'Date']}>
                {payments.slice(0, 100).map((p) => {
                  const member = members.find((m) => m.id === p.memberId);
                  return (
                    <tr key={p.id} className="hover:bg-emerald-50/30">
                      <td className="px-6 py-4"><Badge color="blue">{p.month}</Badge></td>
                      <td className="px-6 py-4 font-bold text-slate-900">{p.memberName}</td>
                      <td className="px-6 py-4 text-slate-600 text-sm">{member?.staffId || '—'}</td>
                      <td className="px-6 py-4 font-bold text-slate-900">{ghc(p.amount)}</td>
                      <td className="px-6 py-4"><Badge color={p.source === 'deducted' ? 'blue' : 'green'}>{p.source}</Badge></td>
                      <td className="px-6 py-4 text-slate-500 text-sm">{formatDate(p.createdAt)}</td>
                    </tr>
                  );
                })}
              </Table>
            )}
          </>
        )}

        {tab === 'import' && (
          <div className="space-y-5 max-w-2xl">
            <div className="p-5 bg-blue-50 border border-blue-200 rounded-3xl">
              <p className="font-bold text-blue-800 mb-2">📋 Import Format (CSV)</p>
              <p className="text-sm text-blue-700">Paste broadsheet data with header row:</p>
              <code className="block mt-3 p-4 bg-white rounded-2xl border border-blue-200 font-mono text-xs text-blue-800">
                staffId,month,amount<br />
                GES/HW/001,2024-01,10<br />
                GES/HW/002,2024-01,10
              </code>
              <p className="text-xs text-blue-600 mt-3">Payments matched by Staff ID. Unrecognized rows are skipped.</p>
            </div>
            <Textarea label="Paste CSV Data" rows={10} value={importText} onChange={(e) => setImportText(e.target.value)}
              placeholder={'staffId,month,amount\nGES/HW/001,2024-01,10\nGES/HW/002,2024-01,10'} />
            {importResult && (
              <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-2xl font-semibold">{importResult}</div>
            )}
            <div className="flex flex-wrap gap-3">
              <Button size="lg" onClick={processImport}><Upload size={18} /> Import & Process</Button>
              <input type="file" accept=".csv,.txt" className="hidden" id="csvfile"
                onChange={(e) => { const f = e.target.files?.[0]; if (f) { const r = new FileReader(); r.onload = (ev) => setImportText(String(ev.target?.result || '')); r.readAsText(f); } }} />
              <Button variant="secondary" onClick={() => document.getElementById('csvfile')?.click()}>📁 Upload File</Button>
            </div>
          </div>
        )}

        {tab === 'add' && (
          <div className="space-y-4 max-w-lg">
            <Select label="Select Member" value={memberId} onChange={(e) => setMemberId(e.target.value)}
              options={[{ value: '', label: '— Select member —' }, ...members.map((m) => ({ value: m.id, label: `${m.fullName} (${m.staffId || 'no ID'})` }))]} />
            <Input label="Month" type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
            <Input label="Amount (GH₵)" type="number" value={String(amount)} onChange={(e) => setAmount(Number(e.target.value))} />
            <Button size="lg" onClick={addPayment} disabled={!memberId}><Plus size={18} /> Add Payment</Button>
          </div>
        )}
      </Card>
    </div>
  );
}

function exportPaymentsCSV(payments: Payment[]) {
  const headers = ['Month', 'Member', 'Amount', 'Source', 'Date'];
  const rows = payments.map((p) => [p.month, p.memberName, String(p.amount), p.source, p.createdAt]);
  const csv = [headers, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `payments_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
}

/* ---------- Complaints ---------- */
function ComplaintsManager({ complaints }: { complaints: Complaint[] }) {
  const [responding, setResponding] = useState<Complaint | null>(null);
  const [response, setResponse] = useState('');
  const [newStatus, setNewStatus] = useState<Complaint['status']>('In Progress');

  const saveResponse = () => {
    if (!responding) return;
    const all = db.getComplaints();
    const idx = all.findIndex((c) => c.id === responding.id);
    if (idx >= 0) { all[idx] = { ...all[idx], response, status: newStatus }; db.setComplaints(all); }
    logActivity('Admin', `Responded to complaint`, `${responding.memberName} - ${responding.subject}`);
    setResponding(null); setResponse('');
  };

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-xl font-bold text-slate-900 tracking-tight">Member Complaints</h3>
            <p className="text-sm text-slate-500 mt-1">
              <span className="font-bold text-blue-600">{complaints.filter((c) => c.status === 'Open').length} open</span> •
              <span className="font-bold text-amber-600 ml-1">{complaints.filter((c) => c.status === 'In Progress').length} in progress</span> •
              <span className="font-bold text-emerald-600 ml-1">{complaints.filter((c) => c.status === 'Resolved').length} resolved</span>
            </p>
          </div>
        </div>

        {complaints.length === 0 ? (
          <EmptyState message="No complaints submitted." title="All quiet!" />
        ) : (
          <div className="space-y-3">
            {complaints.map((c) => (
              <div key={c.id} className="p-5 rounded-3xl border border-slate-100 hover:border-emerald-200 transition">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 flex-wrap mb-2">
                      <p className="font-bold text-slate-900 text-lg">{c.subject}</p>
                      <Badge color={c.status === 'Resolved' ? 'green' : c.status === 'In Progress' ? 'amber' : 'blue'}>
                        {c.status === 'Open' && <Clock size={10} />}
                        {c.status === 'Resolved' && <CheckCircle2 size={10} />}
                        {c.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-500 mb-3">
                      By <span className="font-bold text-slate-700">{c.memberName}</span> • {formatDateTime(c.createdAt)}
                    </p>
                    <p className="text-sm text-slate-700 leading-relaxed">{c.message}</p>
                    {c.response && (
                      <div className="mt-4 p-4 bg-emerald-50 rounded-2xl border border-emerald-200">
                        <p className="text-xs font-bold text-emerald-700 uppercase tracking-wider mb-2">Admin Response</p>
                        <p className="text-sm text-emerald-800 leading-relaxed">{c.response}</p>
                      </div>
                    )}
                  </div>
                  <Button variant="soft" onClick={() => { setResponding(c); setResponse(c.response || ''); setNewStatus(c.status); }}>
                    {c.response ? 'Update' : 'Respond'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal open={!!responding} onClose={() => setResponding(null)} title="Respond to Complaint" size="md" icon={<MessageSquare size={20} />}>
        {responding && (
          <div className="space-y-5">
            <div className="p-5 bg-slate-50 rounded-3xl">
              <p className="font-bold text-slate-900 text-lg">{responding.subject}</p>
              <p className="text-xs text-slate-500 mt-1">by {responding.memberName}</p>
              <p className="text-sm text-slate-700 mt-3 leading-relaxed">{responding.message}</p>
            </div>
            <Select label="Status" value={newStatus} onChange={(e) => setNewStatus(e.target.value as Complaint['status'])}
              options={[{ value: 'Open', label: 'Open' }, { value: 'In Progress', label: 'In Progress' }, { value: 'Resolved', label: 'Resolved' }]} />
            <Textarea label="Response" rows={5} value={response} onChange={(e) => setResponse(e.target.value)} placeholder="Write your response to the member..." />
            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setResponding(null)}>Cancel</Button>
              <Button size="lg" onClick={saveResponse}><Send size={18} /> Save Response</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

/* ---------- Settings ---------- */
function SettingsPanel() {
  const [settings, setSettingsState] = useState<Settings>(db.getSettings());
  const [saved, setSaved] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string>(settings.logoDataUrl || '');

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert('Image too large. Please use an image under 2MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = String(ev.target?.result || '');
      setLogoPreview(dataUrl);
      setSettingsState({ ...settings, logoDataUrl: dataUrl });
    };
    reader.readAsDataURL(file);
  };

  const removeLogo = () => {
    setLogoPreview('');
    setSettingsState({ ...settings, logoDataUrl: '' });
  };

  const save = () => {
    db.setSettings(settings);
    logActivity('Super Admin', 'Updated settings (including branding)');
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Branding / Logo Card */}
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div>
            <h3 className="text-xl font-bold text-slate-900 tracking-tight">Organization Branding</h3>
            <p className="text-sm text-slate-500 mt-1">Upload a logo and set organization name — appears on all dashboards</p>
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => { if (confirm('Reset all settings to defaults?')) { db.setSettings(defaultSettings); setSettingsState(defaultSettings); setLogoPreview(''); } }}>Reset Defaults</Button>
            <Button size="lg" onClick={save}><Sparkles size={18} /> Save Settings</Button>
          </div>
        </div>

        {saved && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-2xl font-semibold flex items-center gap-2">
            <CheckCircle2 size={18} /> Settings saved successfully — logo and branding updated across all dashboards
          </div>
        )}

        <div className="grid md:grid-cols-[auto_1fr] gap-8 items-start">
          {/* Logo upload */}
          <div className="flex flex-col items-center">
            <div className="w-32 h-32 rounded-3xl bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-700 flex items-center justify-center text-white font-bold text-5xl shadow-xl shadow-emerald-600/30 overflow-hidden border-4 border-white ring-4 ring-emerald-100">
              {logoPreview ? (
                <img src={logoPreview} alt="Logo preview" className="w-full h-full object-cover" />
              ) : (
                (settings.organizationName || 'G').charAt(0).toUpperCase()
              )}
            </div>
            <p className="text-xs text-slate-500 mt-4 text-center">Live preview — appears in sidebar brand area on all user dashboards</p>
            <div className="flex gap-2 mt-4">
              <input type="file" accept="image/*" id="logo-upload" className="hidden" onChange={handleLogoUpload} />
              <Button variant="soft" onClick={() => document.getElementById('logo-upload')?.click()}>
                <Upload size={16} /> {logoPreview ? 'Change Logo' : 'Upload Logo'}
              </Button>
              {logoPreview && (
                <Button variant="secondary" onClick={removeLogo}>
                  <Trash2 size={16} /> Remove
                </Button>
              )}
            </div>
            <p className="text-[10px] text-slate-400 mt-3 text-center max-w-[180px]">PNG, JPG, or SVG — square image recommended, under 2MB</p>
          </div>

          {/* Organization fields */}
          <div className="space-y-4 flex-1">
            <div className="grid md:grid-cols-2 gap-4">
              <Input
                label="Organization Name"
                value={settings.organizationName || ''}
                onChange={(e) => setSettingsState({ ...settings, organizationName: e.target.value })}
                placeholder="e.g. GESHWWA"
              />
              <Input
                label="Tagline / Subtitle"
                value={settings.tagline || ''}
                onChange={(e) => setSettingsState({ ...settings, tagline: e.target.value })}
                placeholder="e.g. Ho West Welfare"
              />
            </div>

            <div className="p-5 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-3xl border border-emerald-200">
              <p className="text-xs font-bold text-emerald-700 uppercase tracking-wider mb-3">Live Preview</p>
              <div className="flex items-center gap-3 bg-white p-4 rounded-2xl shadow-sm">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-white font-bold text-lg overflow-hidden">
                  {logoPreview ? <img src={logoPreview} alt="" className="w-full h-full object-cover" /> : (settings.organizationName || 'G').charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-bold text-slate-900">{settings.organizationName || 'GESHWWA'}</p>
                  <p className="text-xs text-slate-500">{settings.tagline || 'Ho West Welfare'}</p>
                </div>
              </div>
              <p className="text-xs text-emerald-700 mt-3">This branding appears in the sidebar of every user's dashboard — Super Admin, Admin, and Member portals.</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Financial Settings */}
      <Card>
        <CardHeader title="Premium & Benefit Amounts" subtitle="Configure dues and benefit amounts" icon={<Wallet size={20} />} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Input label="Monthly Due (GH₵)" type="number" value={String(settings.monthlyDue)} onChange={(e) => setSettingsState({ ...settings, monthlyDue: Number(e.target.value) })} />
          <Input label="Maturity Threshold (months)" type="number" value={String(settings.maturityMonths)} onChange={(e) => setSettingsState({ ...settings, maturityMonths: Number(e.target.value) })} />
          <Input label="Marriage Benefit (GH₵)" type="number" value={String(settings.marriageBenefit)} onChange={(e) => setSettingsState({ ...settings, marriageBenefit: Number(e.target.value) })} />
          <Input label="Hospitalization Benefit (GH₵)" type="number" value={String(settings.hospitalizationBenefit)} onChange={(e) => setSettingsState({ ...settings, hospitalizationBenefit: Number(e.target.value) })} />
          <Input label="Spouse Death Benefit (GH₵)" type="number" value={String(settings.spouseDeathBenefit)} onChange={(e) => setSettingsState({ ...settings, spouseDeathBenefit: Number(e.target.value) })} />
          <Input label="Parent Death Benefit (GH₵)" type="number" value={String(settings.parentDeathBenefit)} onChange={(e) => setSettingsState({ ...settings, parentDeathBenefit: Number(e.target.value) })} />
          <Input label="Member Death Benefit (GH₵)" type="number" value={String(settings.memberDeathBenefit)} onChange={(e) => setSettingsState({ ...settings, memberDeathBenefit: Number(e.target.value) })} />
        </div>
      </Card>

      {/* Rules */}
      <Card>
        <CardHeader title="Benefit Calculation Rules" subtitle="Automated formulas used by the system" icon={<BookOpen size={20} />} />
        <div className="space-y-3">
          <RuleRow title="Marriage" value={`GH₵${settings.marriageBenefit} + attendance tracking`} />
          <RuleRow title="Hospitalization" value={`GH₵${settings.hospitalizationBenefit}`} />
          <RuleRow title="Spouse Death" value={`GH₵${settings.spouseDeathBenefit} + 2 bottles Castle Bridge`} />
          <RuleRow title="Parent Death" value={`GH₵${settings.parentDeathBenefit}`} />
          <RuleRow title="Member Death" value={`GH₵${settings.memberDeathBenefit} + 2 bottles + 4 crates minerals`} />
          <div className="p-5 bg-amber-50 rounded-3xl border border-amber-200">
            <p className="font-bold text-amber-800 mb-2">Retirement / Release / Transfer / Study Leave</p>
            <p className="text-sm text-amber-700 leading-relaxed">
              • No prior benefits: <span className="font-bold">75%</span> of contributions + GH₵100<br />
              • Has received benefits: <span className="font-bold">30%</span> of contributions + GH₵100
            </p>
          </div>
          <div className="p-5 bg-blue-50 rounded-3xl border border-blue-200">
            <p className="font-bold text-blue-800 mb-2">Maturity Requirement</p>
            <p className="text-sm text-blue-700 leading-relaxed">
              Minimum <span className="font-bold">{settings.maturityMonths} months</span> of contributions required for benefit eligibility.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}

function RuleRow({ title, value }: { title: string; value: string }) {
  return (
    <div className="p-4 bg-slate-50 rounded-2xl flex items-start justify-between gap-4 flex-wrap">
      <p className="font-bold text-slate-800">{title}</p>
      <p className="text-sm text-slate-600 text-right">{value}</p>
    </div>
  );
}

/* ---------- Logs ---------- */
function LogsPanel({ logs }: { logs: any[] }) {
  const [filter, setFilter] = useState('');
  const filtered = logs.filter((l) => !filter || l.actor.toLowerCase().includes(filter.toLowerCase()) || l.action.toLowerCase().includes(filter.toLowerCase()));

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-xl font-bold text-slate-900 tracking-tight">Activity Logs</h3>
            <p className="text-sm text-slate-500 mt-1">Complete audit trail of system actions · <span className="font-bold">{filtered.length}</span> entries</p>
          </div>
          <div className="flex gap-3 items-center">
            <div className="relative">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input className="pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-2xl bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-emerald-500/30" placeholder="Search logs..." value={filter} onChange={(e) => setFilter(e.target.value)} />
            </div>
            <Button variant="secondary" onClick={() => {
              const headers = ['Actor', 'Action', 'Target', 'Date'];
              const rows = logs.map((l) => [l.actor, l.action, l.target || '', l.createdAt]);
              const csv = [headers, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
              const blob = new Blob([csv], { type: 'text/csv' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `activity_logs_${new Date().toISOString().slice(0, 10)}.csv`;
              a.click();
            }}><Download size={16} /> Export</Button>
          </div>
        </div>

        {logs.length === 0 ? (
          <EmptyState message="No activity logged yet." />
        ) : (
          <div className="space-y-2 max-h-[70vh] overflow-y-auto pr-2">
            {filtered.map((l) => (
              <div key={l.id} className="flex items-start gap-4 p-4 rounded-2xl hover:bg-emerald-50/40 transition">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shrink-0 shadow-md">
                  <Activity size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-700">
                    <span className="font-bold text-slate-900">{l.actor}</span> {l.action.toLowerCase()}
                  </p>
                  {l.target && <p className="text-xs text-slate-500 mt-1">{l.target}</p>}
                </div>
                <span className="text-[11px] text-slate-400 font-bold shrink-0">{formatDateTime(l.createdAt)}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

/* ---------- Reports ---------- */
function ReportsPanel({ members, applications, payments }: { members: User[]; applications: BenefitApplication[]; payments: Payment[] }) {
  const activeMembers = members.filter((m) => m.status === 'Active').length;
  const retiredMembers = members.filter((m) => m.status === 'Retired').length;
  const approved = applications.filter((a) => a.status === 'Approved');
  const rejected = applications.filter((a) => a.status === 'Rejected');
  const pending = applications.filter((a) => a.status === 'Pending');
  const approvedTotal = approved.reduce((s, a) => s + a.amount, 0);
  const totalRevenue = payments.reduce((s, p) => s + p.amount, 0);

  const benefitBreakdown: Record<string, number> = {};
  approved.forEach((a) => { benefitBreakdown[a.type] = (benefitBreakdown[a.type] || 0) + a.amount; });

  const exportMembersReport = () => {
    const headers = ['Full Name', 'Staff ID', 'SSNIT', 'School/Station', 'Contact', 'Email', 'Status', 'Join Date', 'Total Contributions'];
    const rows = members.map(m => {
      const contrib = payments.filter(p => p.memberId === m.id).reduce((s, p) => s + p.amount, 0);
      return [m.fullName, m.staffId, m.ssnit, m.school, m.contact, m.email, m.status, m.joinDate, contrib];
    });
    const csv = [headers, ...rows].map(r => r.map(c => `"${String(c || '').toUpperCase().replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `detailed_members_report_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  const exportDuesReport = () => {
    const headers = ['Member Name', 'Staff ID', 'Month', 'Year', 'Amount', 'Source', 'Payment Date'];
    const rows = payments.map(p => {
      const member = members.find(m => m.id === p.memberId);
      const [year, month] = p.month.split('-');
      return [p.memberName, member?.staffId, month, year, p.amount, p.source, p.createdAt];
    });
    const csv = [headers, ...rows].map(r => r.map(c => `"${String(c || '').toUpperCase().replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dues_contributions_report_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  const exportFullReport = () => {
    const report = [
      ['GESHWWA — MANAGEMENT REPORT', ''],
      [`GENERATED: ${new Date().toLocaleString().toUpperCase()}`, ''],
      ['', ''],
      ['SUMMARY', ''],
      ['ACTIVE MEMBERS', String(activeMembers)],
      ['RETIRED MEMBERS', String(retiredMembers)],
      ['TOTAL CONTRIBUTIONS (GH₵)', String(totalRevenue)],
      ['APPROVED APPLICATIONS', String(approved.length)],
      ['APPROVED VALUE (GH₵)', String(approvedTotal)],
      ['PENDING APPLICATIONS', String(pending.length)],
      ['REJECTED APPLICATIONS', String(rejected.length)],
      ['', ''],
      ['BENEFITS BY TYPE', ''],
      ...Object.entries(benefitBreakdown).map(([k, v]) => [k.toUpperCase(), String(v)]),
    ];
    const csv = report.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `geshwwa_full_management_report_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div>
            <h3 className="text-xl font-bold text-slate-900 tracking-tight uppercase">Reports & Analytics</h3>
            <p className="text-sm text-slate-500 mt-1 uppercase font-bold">Comprehensive overview of association activities</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="soft" onClick={exportMembersReport}><Download size={16} /> Members Report</Button>
            <Button variant="soft" onClick={exportDuesReport}><Download size={16} /> Dues Report</Button>
            <Button size="lg" onClick={exportFullReport}><Download size={18} /> Full Management Report</Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Active Members" value={activeMembers} icon={<Users size={22} />} color="emerald" />
          <StatCard label="Total Contributions" value={ghc(totalRevenue)} icon={<Wallet size={22} />} color="blue" />
          <StatCard label="Benefits Paid Out" value={ghc(approvedTotal)} icon={<Heart size={22} />} color="purple" />
          <StatCard label="Applications Processed" value={approved.length + rejected.length} icon={<FileText size={22} />} color="amber" />
        </div>
      </Card>

      <div className="grid md:grid-cols-3 gap-6">
        <Card>
          <CardHeader title="Benefits by Type" subtitle="Approved benefit amounts" icon={<PieChart size={20} />} />
          <div className="space-y-4">
            {Object.keys(benefitBreakdown).length === 0 ? (
              <EmptyState message="No approved benefits yet." title="No data" />
            ) : (
              Object.entries(benefitBreakdown).map(([type, amount]) => {
                const pct = approvedTotal ? (amount / approvedTotal) * 100 : 0;
                return (
                  <div key={type}>
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="font-bold text-slate-700">{type}</span>
                      <span className="font-bold text-slate-900">{ghc(amount)}</span>
                    </div>
                    <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Card>

        <Card>
          <CardHeader title="Application Status" subtitle="Processing summary" icon={<Filter size={20} />} />
          <div className="space-y-3">
            <div className="p-5 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-3xl border border-emerald-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Approved</p>
                  <p className="text-4xl font-bold text-emerald-800 mt-2 tracking-tight">{approved.length}</p>
                </div>
                <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-lg shadow-emerald-600/30">
                  <CheckCircle2 size={28} />
                </div>
              </div>
            </div>
            <div className="p-5 bg-amber-50 rounded-3xl border border-amber-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-amber-700 uppercase tracking-wider">Pending</p>
                  <p className="text-4xl font-bold text-amber-800 mt-2 tracking-tight">{pending.length}</p>
                </div>
                <div className="w-14 h-14 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-lg shadow-amber-500/30">
                  <Clock size={28} />
                </div>
              </div>
            </div>
            <div className="p-5 bg-rose-50 rounded-3xl border border-rose-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-rose-700 uppercase tracking-wider">Rejected</p>
                  <p className="text-4xl font-bold text-rose-800 mt-2 tracking-tight">{rejected.length}</p>
                </div>
                <div className="w-14 h-14 rounded-2xl bg-rose-500 text-white flex items-center justify-center shadow-lg shadow-rose-500/30">
                  <XCircle size={28} />
                </div>
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Financial Snapshot" subtitle="Revenue vs Benefits" icon={<TrendingUp size={20} />} />
          <div className="space-y-4">
            <div className="p-5 bg-gradient-to-br from-emerald-700 to-teal-800 rounded-3xl text-white">
              <p className="text-xs font-bold text-emerald-200 uppercase tracking-wider">Total Contributions</p>
              <p className="text-4xl font-bold mt-2 tracking-tight">{ghc(totalRevenue)}</p>
              <p className="text-xs text-emerald-200 mt-2">{payments.length} payments recorded</p>
            </div>
            <div className="p-5 bg-slate-50 rounded-3xl border border-slate-200">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Benefits Paid</p>
              <p className="text-3xl font-bold text-slate-900 mt-2 tracking-tight">{ghc(approvedTotal)}</p>
              <div className="mt-3 h-2 bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-purple-500 to-purple-600 rounded-full" style={{ width: `${totalRevenue ? (approvedTotal / totalRevenue) * 100 : 0}%` }} />
              </div>
              <p className="text-xs text-slate-500 mt-2">
                {totalRevenue ? ((approvedTotal / totalRevenue) * 100).toFixed(1) : '0'}% of contributions disbursed
              </p>
            </div>
            <div className="p-5 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-3xl border border-blue-200">
              <p className="text-xs font-bold text-blue-700 uppercase tracking-wider">Net Position</p>
              <p className="text-3xl font-bold text-blue-800 mt-2 tracking-tight">{ghc(totalRevenue - approvedTotal)}</p>
              <p className="text-xs text-blue-600 mt-2">Contributions retained in fund</p>
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader title="Monthly Collection Trend" subtitle="Last 12 months" icon={<TrendingUp size={20} />} />
        <div className="pt-4">
          {(() => {
            const byMonth: Record<string, number> = {};
            payments.forEach((p) => { byMonth[p.month] = (byMonth[p.month] || 0) + p.amount; });
            const months = Object.keys(byMonth).sort().slice(-12);
            const max = Math.max(...Object.values(byMonth), 1);
            if (months.length === 0) return <EmptyState message="No payment data yet." title="No data" />;
            return (
              <div className="flex items-end gap-3 h-64 px-2">
                {months.map((m) => (
                  <div key={m} className="flex-1 flex flex-col items-center gap-2 group">
                    <div className="text-[10px] font-bold text-emerald-700 opacity-0 group-hover:opacity-100 transition">{ghc(byMonth[m])}</div>
                    <div className="w-full bg-gradient-to-t from-emerald-500 to-emerald-400 rounded-t-3xl shadow-lg shadow-emerald-500/20 hover:from-emerald-600 hover:to-emerald-500 transition-all cursor-pointer" style={{ height: `${(byMonth[m] / max) * 100}%`, minHeight: '10px' }} />
                    <div className="text-[10px] font-bold text-slate-500">{m.slice(2).replace('-', '/')}</div>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
      </Card>
    </div>
  );
}
