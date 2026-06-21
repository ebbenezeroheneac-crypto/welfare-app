import { User, Payment, BenefitApplication, Complaint, ActivityLog, Settings } from './types';

const KEYS = {
  users: 'geshwwa_users',
  payments: 'geshwwa_payments',
  applications: 'geshwwa_applications',
  complaints: 'geshwwa_complaints',
  logs: 'geshwwa_logs',
  settings: 'geshwwa_settings',
  session: 'geshwwa_session',
};

export const defaultSettings: Settings = {
  monthlyDue: 10,
  marriageBenefit: 1000,
  hospitalizationBenefit: 500,
  spouseDeathBenefit: 500,
  parentDeathBenefit: 1000,
  memberDeathBenefit: 1000,
  maturityMonths: 6,
  logoDataUrl: '',
  organizationName: 'GESHWWA',
  tagline: 'Ho West Welfare',
};

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function save<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

export const db = {
  getUsers: (): User[] => load<User[]>(KEYS.users, []),
  setUsers: (v: User[]) => save(KEYS.users, v),
  getPayments: (): Payment[] => load<Payment[]>(KEYS.payments, []),
  setPayments: (v: Payment[]) => save(KEYS.payments, v),
  getApplications: (): BenefitApplication[] => load<BenefitApplication[]>(KEYS.applications, []),
  setApplications: (v: BenefitApplication[]) => save(KEYS.applications, v),
  getComplaints: (): Complaint[] => load<Complaint[]>(KEYS.complaints, []),
  setComplaints: (v: Complaint[]) => save(KEYS.complaints, v),
  getLogs: (): ActivityLog[] => load<ActivityLog[]>(KEYS.logs, []),
  setLogs: (v: ActivityLog[]) => save(KEYS.logs, v),
  getSettings: (): Settings => load<Settings>(KEYS.settings, defaultSettings),
  setSettings: (v: Settings) => save(KEYS.settings, v),
  getSession: (): string | null => localStorage.getItem(KEYS.session),
  setSession: (id: string) => localStorage.setItem(KEYS.session, id),
  clearSession: () => localStorage.removeItem(KEYS.session),
};

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export function logActivity(actor: string, action: string, target?: string) {
  const logs = db.getLogs();
  logs.unshift({
    id: uid(),
    actor,
    action,
    target,
    createdAt: new Date().toISOString(),
  });
  // keep last 500
  db.setLogs(logs.slice(0, 500));
}

export function seedIfEmpty() {
  const users = db.getUsers();
  if (users.length === 0) {
    const now = new Date().toISOString();
    const seeded: User[] = [
      {
        id: uid(),
        role: 'superadmin',
        email: 'super@gesshwwa.org',
        password: 'super123',
        fullName: 'Super Administrator',
        contact: '0240000000',
        status: 'Active',
        createdAt: now,
      },
      {
        id: uid(),
        role: 'admin',
        email: 'admin@gesshwwa.org',
        password: 'admin123',
        fullName: 'System Admin',
        contact: '0241111111',
        status: 'Active',
        createdAt: now,
      },
      {
        id: uid(),
        role: 'member',
        email: 'member@gesshwwa.org',
        password: 'member123',
        fullName: 'John Kwame Doe',
        contact: '0242222222',
        nationality: 'Ghanaian',
        placeOfBirth: 'Ho',
        dateOfBirth: '1985-04-12',
        staffId: 'GES/HW/001',
        regdNo: 'REG-001',
        ssnit: 'S0000001',
        currentStation: 'Ho West District',
        school: 'DZolo-Kpuita Basic School',
        gender: 'Male',
        maritalStatus: 'Married',
        nextOfKin: 'Mary Doe',
        nextOfKinContact: '0243333333',
        children: [
          { name: 'Kojo Doe', dob: '2010-05-01' },
          { name: 'Ama Doe', dob: '2013-09-15' },
        ],
        beneficiaries: { father: 'Kofi Doe', mother: 'Akua Doe', spouse: 'Mary Doe' },
        status: 'Active',
        joinDate: '2022-01-10',
        monthlyDue: 10,
        totalContributions: 360,
        hasReceivedBenefits: false,
        createdAt: now,
      },
      {
        id: uid(),
        role: 'member',
        email: 'akosua@gesshwwa.org',
        password: 'member123',
        fullName: 'Akosua Mensah',
        contact: '0244444444',
        nationality: 'Ghanaian',
        placeOfBirth: 'Kumasi',
        dateOfBirth: '1990-07-20',
        staffId: 'GES/HW/002',
        regdNo: 'REG-002',
        ssnit: 'S0000002',
        currentStation: 'Ho West District',
        school: 'Ho West SHS',
        gender: 'Female',
        maritalStatus: 'Single',
        nextOfKin: 'Yaw Mensah',
        nextOfKinContact: '0245555555',
        children: [],
        beneficiaries: { father: 'Yaw Mensah', mother: 'Adwoa Mensah', spouse: '' },
        status: 'Active',
        joinDate: '2023-06-01',
        monthlyDue: 10,
        totalContributions: 120,
        hasReceivedBenefits: false,
        createdAt: now,
      },
    ];
    db.setUsers(seeded);

    // seed payments for John Doe
    const payments: Payment[] = [];
    const member = seeded[2];
    for (let m = 1; m <= 12; m++) {
      payments.push({
        id: uid(),
        memberId: member.id,
        memberName: member.fullName,
        month: `2024-${String(m).padStart(2, '0')}`,
        amount: 10,
        source: 'deducted',
        createdAt: new Date(2024, m - 1, 5).toISOString(),
      });
    }
    db.setPayments(payments);
    db.setSettings(defaultSettings);
    logActivity('system', 'Database seeded with demo accounts');
  }
}

export function formatDate(iso: string) {
  if (!iso) return '-';
  const d = new Date(iso);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateTime(iso: string) {
  if (!iso) return '-';
  const d = new Date(iso);
  return d.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function ghc(amount: number) {
  return `GH₵${amount.toFixed(2)}`;
}
