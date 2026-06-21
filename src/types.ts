export type Role = 'superadmin' | 'admin' | 'member';

export type MemberStatus = 'Active' | 'Retired' | 'Transferred' | 'Dismissed' | 'Pending';

export type ApplicationStatus = 'Pending' | 'Approved' | 'Rejected';

export type BenefitType =
  | 'Marriage'
  | 'Hospitalization'
  | 'Spouse Death'
  | 'Parent Death'
  | 'Member Death'
  | 'Retirement/Release/Transfer/Study Leave';

export interface Child {
  name: string;
  dob: string;
}

export interface Beneficiary {
  father: string;
  mother: string;
  spouse: string;
}

export interface User {
  id: string;
  role: Role;
  email: string;
  password: string;
  fullName: string;
  contact: string;
  nationality?: string;
  placeOfBirth?: string;
  dateOfBirth?: string;
  staffId?: string;
  regdNo?: string;
  ssnit?: string;
  currentStation?: string;
  school?: string;
  gender?: 'Male' | 'Female';
  maritalStatus?: 'Married' | 'Widowed' | 'Single' | 'Divorced';
  nextOfKin?: string;
  nextOfKinContact?: string;
  children?: Child[];
  beneficiaries?: Beneficiary;
  status?: MemberStatus;
  joinDate?: string;
  monthlyDue?: number;
  totalContributions?: number;
  hasReceivedBenefits?: boolean;
  createdAt: string;
}

export interface Payment {
  id: string;
  memberId: string;
  memberName: string;
  month: string; // e.g. 2024-01
  amount: number;
  source: 'deducted' | 'manual';
  note?: string;
  createdAt: string;
}

export type DisbursementStatus = 'Not Applicable' | 'Pending Disbursement' | 'Disbursed';

export interface BenefitApplication {
  id: string;
  memberId: string;
  memberName: string;
  type: BenefitType;
  description: string;
  amount: number;
  documentUrl?: string;
  status: ApplicationStatus;
  reviewNote?: string;
  reviewedBy?: string;
  createdAt: string;
  reviewedAt?: string;
  autoRejected?: boolean;
  autoRejectReason?: string;
  disbursementStatus?: DisbursementStatus;
  disbursedAt?: string;
  disbursedBy?: string;
  disbursementNote?: string;
}

export interface Complaint {
  id: string;
  memberId: string;
  memberName: string;
  subject: string;
  message: string;
  status: 'Open' | 'In Progress' | 'Resolved';
  response?: string;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  actor: string;
  action: string;
  target?: string;
  createdAt: string;
}

export interface Settings {
  monthlyDue: number;
  marriageBenefit: number;
  hospitalizationBenefit: number;
  spouseDeathBenefit: number;
  parentDeathBenefit: number;
  memberDeathBenefit: number;
  maturityMonths: number;
  logoDataUrl?: string;
  organizationName?: string;
  tagline?: string;
}
