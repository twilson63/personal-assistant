export interface User {
  id: string;
  email: string;
  name?: string;
  createdAt: Date;
  trustLevel: number;
  settings: UserSettings;
}

export interface UserSettings {
  dailySummaryEnabled: boolean;
  dailySummaryTime: string;
  newsletterDigestEnabled: boolean;
  newsletterDigestFrequency: 'daily' | 'weekly';
  autoArchiveEnabled: boolean;
  autoArchiveThreshold: number;
  notificationsEnabled: boolean;
}

export interface UserEmail {
  id: string;
  userId: string;
  gmailId: string;
  threadId: string;
  from: string;
  fromEmail: string;
  subject: string;
  preview: string;
  body?: string;
  receivedAt: Date;
  isRead: boolean;
  isArchived: boolean;
  isUrgent: boolean;
  isNewsletter: boolean;
  category: EmailCategory;
  trustScore: number;
}

export type EmailCategory =
  | 'urgent'
  | 'newsletter'
  | 'notification'
  | 'promotion'
  | 'social'
  | 'update'
  | 'spam'
  | 'unknown';

export interface DailySummaryStats {
  totalEmails: number;
  urgentCount: number;
  autoArchivedCount: number;
  newslettersCount: number;
  timeSavedMinutes: number;
}

export interface SendSummaryResult {
  success: boolean;
  emailId?: string;
  error?: string;
}

export interface WebhookPayload {
  type: string;
  data: {
    email_id: string;
    from: string;
    to: string[];
    created_at: string;
    subject?: string;
    click?: {
      link: string;
      timestamp: string;
    };
    open?: {
      timestamp: string;
      user_agent: string;
    };
  };
}

export const EMAIL_CATEGORIES = {
  urgent: { label: 'Urgent', color: '#ef4444', priority: 1 },
  newsletter: { label: 'Newsletter', color: '#8b5cf6', priority: 3 },
  notification: { label: 'Notification', color: '#3b82f6', priority: 2 },
  promotion: { label: 'Promotion', color: '#f59e0b', priority: 4 },
  social: { label: 'Social', color: '#10b981', priority: 5 },
  update: { label: 'Update', color: '#6b7280', priority: 6 },
  spam: { label: 'Spam', color: '#dc2626', priority: 7 },
  unknown: { label: 'Other', color: '#9ca3af', priority: 8 },
} as const;

export const TRUST_LEVELS = {
  0: { label: 'New', minDays: 0, minEmails: 0 },
  1: { label: 'Growing', minDays: 7, minEmails: 10 },
  2: { label: 'Established', minDays: 30, minEmails: 50 },
  3: { label: 'Trusted', minDays: 90, minEmails: 200 },
  4: { label: 'Expert', minDays: 365, minEmails: 1000 },
} as const;