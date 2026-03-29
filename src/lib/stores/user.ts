import { writable } from 'svelte/store';

export type TrustLevel = 'low' | 'medium' | 'high' | 'full';

export interface User {
  id: string;
  email: string;
  name: string;
  picture?: string;
  trustLevel: TrustLevel;
  emailsProcessed: number;
  timeSavedMinutes: number;
  accuracyScore: number;
}

interface UserState {
  isAuthenticated: boolean;
  user: User | null;
  loading: boolean;
}

const initialState: UserState = {
  isAuthenticated: false,
  user: null,
  loading: true
};

function createUserStore() {
  const { subscribe, set, update } = writable<UserState>(initialState);

  return {
    subscribe,
    login: (user: User) => {
      set({
        isAuthenticated: true,
        user,
        loading: false
      });
    },
    logout: () => {
      set(initialState);
    },
    updateTrustLevel: (level: TrustLevel) => {
      update(state => ({
        ...state,
        user: state.user ? { ...state.user, trustLevel: level } : null
      }));
    },
    updateStats: (emailsProcessed: number, timeSavedMinutes: number, accuracyScore: number) => {
      update(state => ({
        ...state,
        user: state.user ? {
          ...state.user,
          emailsProcessed,
          timeSavedMinutes,
          accuracyScore
        } : null
      }));
    },
    stopLoading: () => {
      update(state => ({ ...state, loading: false }));
    }
  };
}

export const user = createUserStore();