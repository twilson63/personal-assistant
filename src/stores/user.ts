import { writable } from 'svelte/store';

export type TrustLevel = 'low' | 'medium' | 'high' | 'full';

export interface VIPSender {
  email: string;
  name: string;
}

export interface UserPreferences {
  vipSenders: VIPSender[];
  newsletterFrequency: 'daily' | 'weekly' | 'none';
  autoCategorize: boolean;
}

export interface User {
  id: string;
  email: string;
  name: string;
  picture?: string;
  isAuthenticated: boolean;
  trustLevel: TrustLevel;
  preferences: UserPreferences;
  onboardingComplete: boolean;
  onboardingStep: number;
}

const defaultUser: User = {
  id: '',
  email: '',
  name: '',
  isAuthenticated: false,
  trustLevel: 'low',
  preferences: {
    vipSenders: [],
    newsletterFrequency: 'weekly',
    autoCategorize: true
  },
  onboardingComplete: false,
  onboardingStep: 0
};

function createUserStore() {
  const { subscribe, set, update } = writable<User>(defaultUser);

  return {
    subscribe,
    setUser: (user: Partial<User>) => update(u => ({ ...u, ...user })),
    setAuthenticated: (isAuthenticated: boolean) => update(u => ({ ...u, isAuthenticated })),
    setTrustLevel: (trustLevel: TrustLevel) => update(u => ({ ...u, trustLevel })),
    setPreferences: (preferences: Partial<UserPreferences>) => 
      update(u => ({ ...u, preferences: { ...u.preferences, ...preferences } })),
    addVIPSender: (sender: VIPSender) => 
      update(u => ({ 
        ...u, 
        preferences: { 
          ...u.preferences, 
          vipSenders: [...u.preferences.vipSenders, sender] 
        } 
      })),
    removeVIPSender: (email: string) => 
      update(u => ({ 
        ...u, 
        preferences: { 
          ...u.preferences, 
          vipSenders: u.preferences.vipSenders.filter(s => s.email !== email) 
        } 
      })),
    setOnboardingStep: (step: number) => update(u => ({ ...u, onboardingStep: step })),
    completeOnboarding: () => update(u => ({ ...u, onboardingComplete: true, onboardingStep: 0 })),
    logout: () => set(defaultUser),
    reset: () => set(defaultUser)
  };
}

export const user = createUser_store();

function createUser_store() {
  const { subscribe, set, update } = writable<User>(defaultUser);

  return {
    subscribe,
    setUser: (user: Partial<User>) => update(u => ({ ...u, ...user })),
    setAuthenticated: (isAuthenticated: boolean) => update(u => ({ ...u, isAuthenticated })),
    setTrustLevel: (trustLevel: TrustLevel) => update(u => ({ ...u, trustLevel })),
    setPreferences: (preferences: Partial<UserPreferences>) => 
      update(u => ({ ...u, preferences: { ...u.preferences, ...preferences } })),
    addVIPSender: (sender: VIPSender) => 
      update(u => ({ 
        ...u, 
        preferences: { 
          ...u.preferences, 
          vipSenders: [...u.preferences.vipSenders, sender] 
        } 
      })),
    removeVIPSender: (email: string) => 
      update(u => ({ 
        ...u, 
        preferences: { 
          ...u.preferences, 
          vipSenders: u.preferences.vipSenders.filter(s => s.email !== email) 
        } 
      })),
    setOnboardingStep: (step: number) => update(u => ({ ...u, onboardingStep: step })),
    completeOnboarding: () => update(u => ({ ...u, onboardingComplete: true, onboardingStep: 0 })),
    logout: () => set(defaultUser),
    reset: () => set(defaultUser)
  };
}

export const user = createUser_store();