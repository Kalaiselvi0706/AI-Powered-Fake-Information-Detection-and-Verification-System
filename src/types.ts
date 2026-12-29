export type VerificationStatus = 'verified' | 'fake' | 'unverified';

export type AnalysisLanguage = 'English' | 'Tamil';

export type ThemePreference = 'Light Glass' | 'System';

export type AppScreen =
  | 'dashboard'
  | 'verify'
  | 'result'
  | 'history'
  | 'sources'
  | 'profile'
  | 'login'
  | 'register';

export interface EvidenceItem {
  sourceName: string;
  url: string;
  summary: string;
}

export interface VerificationRecord {
  id: string;
  claim: string;
  imageName?: string;
  status: VerificationStatus;
  confidence: number;
  statusSubtitle: string;
  shortSummary: string;
  aiAnalysis: string;
  supportingEvidence: EvidenceItem[];
  contradictingEvidence: EvidenceItem[];
  sourcesChecked: number;
  language: AnalysisLanguage;
  createdAt: string;
  demoMode?: boolean;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  language: AnalysisLanguage;
  notificationsEnabled: boolean;
  theme: ThemePreference;
  twoFactorEnabled: boolean;
}

export interface TrustedSource {
  id: string;
  name: string;
  monogram: string;
  monogramTone: 'blue' | 'lavender';
  category: 'fact-checking' | 'news' | 'government' | 'science';
  categoryLabel: string;
  description: string;
  url: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  unread: boolean;
  verificationId?: string;
}
