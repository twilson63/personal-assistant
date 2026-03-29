export interface UserPreferences {
  vipSenders: string[];
  newsletterPatterns: string[];
  promoPatterns: string[];
  customRules: CustomRule[];
}

export interface CustomRule {
  id: string;
  name: string;
  pattern: string;
  action: 'archive' | 'delete' | 'star' | 'label' | 'forward';
  labelName?: string;
  forwardTo?: string;
  enabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const STORAGE_KEY = 'user_preferences_v1';

const DEFAULT_PREFERENCES: UserPreferences = {
  vipSenders: [],
  newsletterPatterns: [
    'newsletter@',
    'news@',
    'noreply@',
    'no-reply@',
    '@mailchimp',
    '@sendgrid',
    '@convertkit',
    '@substack'
  ],
  promoPatterns: [
    'promo@',
    'offers@',
    'deals@',
    'discount@',
    'sale@',
    '@promotions',
    'unsubscribe'
  ],
  customRules: []
};

function load(): UserPreferences {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_PREFERENCES };
  }
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return {
        ...DEFAULT_PREFERENCES,
        ...parsed,
        customRules: (parsed.customRules || []).map((rule: CustomRule) => ({
          ...rule,
          createdAt: new Date(rule.createdAt),
          updatedAt: new Date(rule.updatedAt)
        }))
      };
    }
  } catch (e) {
    console.error('Failed to load preferences:', e);
  }
  return { ...DEFAULT_PREFERENCES };
}

function save(prefs: UserPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch (e) {
    console.error('Failed to save preferences:', e);
  }
}

export function getPreferences(): UserPreferences {
  return load();
}

export function addVIPSender(email: string): UserPreferences {
  const prefs = load();
  if (!prefs.vipSenders.includes(email.toLowerCase())) {
    prefs.vipSenders.push(email.toLowerCase());
    save(prefs);
  }
  return prefs;
}

export function removeVIPSender(email: string): UserPreferences {
  const prefs = load();
  prefs.vipSenders = prefs.vipSenders.filter(s => s !== email.toLowerCase());
  save(prefs);
  return prefs;
}

export function addNewsletterPattern(pattern: string): UserPreferences {
  const prefs = load();
  if (!prefs.newsletterPatterns.includes(pattern.toLowerCase())) {
    prefs.newsletterPatterns.push(pattern.toLowerCase());
    save(prefs);
  }
  return prefs;
}

export function removeNewsletterPattern(pattern: string): UserPreferences {
  const prefs = load();
  prefs.newsletterPatterns = prefs.newsletterPatterns.filter(p => p !== pattern.toLowerCase());
  save(prefs);
  return prefs;
}

export function addPromoPattern(pattern: string): UserPreferences {
  const prefs = load();
  if (!prefs.promoPatterns.includes(pattern.toLowerCase())) {
    prefs.promoPatterns.push(pattern.toLowerCase());
    save(prefs);
  }
  return prefs;
}

export function removePromoPattern(pattern: string): UserPreferences {
  const prefs = load();
  prefs.promoPatterns = prefs.promoPatterns.filter(p => p !== pattern.toLowerCase());
  save(prefs);
  return prefs;
}

export function addCustomRule(rule: Omit<CustomRule, 'id' | 'createdAt' | 'updatedAt'>): UserPreferences {
  const prefs = load();
  const newRule: CustomRule = {
    ...rule,
    id: crypto.randomUUID(),
    createdAt: new Date(),
    updatedAt: new Date()
  };
  prefs.customRules.push(newRule);
  save(prefs);
  return prefs;
}

export function updateCustomRule(id: string, updates: Partial<Omit<CustomRule, 'id' | 'createdAt'>>): UserPreferences {
  const prefs = load();
  const index = prefs.customRules.findIndex(r => r.id === id);
  if (index !== -1) {
    prefs.customRules[index] = {
      ...prefs.customRules[index],
      ...updates,
      updatedAt: new Date()
    };
    save(prefs);
  }
  return prefs;
}

export function deleteCustomRule(id: string): UserPreferences {
  const prefs = load();
  prefs.customRules = prefs.customRules.filter(r => r.id !== id);
  save(prefs);
  return prefs;
}

export function isVIPSender(sender: string): boolean {
  const prefs = load();
  const normalizedSender = sender.toLowerCase();
  return prefs.vipSenders.some(vip => normalizedSender.includes(vip));
}

export function matchesNewsletterPattern(sender: string, subject?: string): boolean {
  const prefs = load();
  const normalizedSender = sender.toLowerCase();
  const normalizedSubject = (subject || '').toLowerCase();
  return prefs.newsletterPatterns.some(pattern =>
    normalizedSender.includes(pattern) || normalizedSubject.includes(pattern)
  );
}

export function matchesPromoPattern(sender: string, subject?: string, body?: string): boolean {
  const prefs = load();
  const normalizedSender = sender.toLowerCase();
  const normalizedSubject = (subject || '').toLowerCase();
  const normalizedBody = (body || '').toLowerCase();
  return prefs.promoPatterns.some(pattern =>
    normalizedSender.includes(pattern) ||
    normalizedSubject.includes(pattern) ||
    normalizedBody.includes(pattern)
  );
}

export function getApplicableRules(sender: string, subject?: string, body?: string): CustomRule[] {
  const prefs = load();
  const normalizedSender = sender.toLowerCase();
  const normalizedSubject = (subject || '').toLowerCase();
  const normalizedBody = (body || '').toLowerCase();

  return prefs.customRules.filter(rule => {
    if (!rule.enabled) return false;
    const pattern = rule.pattern.toLowerCase();
    return normalizedSender.includes(pattern) ||
           normalizedSubject.includes(pattern) ||
           normalizedBody.includes(pattern);
  });
}