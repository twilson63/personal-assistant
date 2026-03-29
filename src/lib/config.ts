export const config = {
  // Google OAuth
  google: {
    clientId: import.meta.env.VITE_GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID || '',
    clientSecret: import.meta.env.VITE_GOOGLE_CLIENT_SECRET || process.env.GOOGLE_CLIENT_SECRET || '',
    redirectUri: import.meta.env.VITE_GOOGLE_REDIRECT_URI || process.env.GOOGLE_REDIRECT_URI || 'http://localhost:5173/api/auth/callback',
    scopes: [
      'https://www.googleapis.com/auth/gmail.readonly',
      'https://www.googleapis.com/auth/gmail.modify',
      'https://www.googleapis.com/auth/userinfo.email',
      'https://www.googleapis.com/auth/userinfo.profile',
    ],
  },

  // ScoutOS
  scout: {
    apiKey: import.meta.env.VITE_SCOUT_API_KEY || process.env.SCOUT_API_KEY || '',
    orgId: import.meta.env.VITE_SCOUT_ORG_ID || process.env.SCOUT_ORG_ID || '',
    agentId: import.meta.env.VITE_SCOUT_AGENT_ID || process.env.SCOUT_AGENT_ID || '',
    baseUrl: 'https://api.scoutos.com',
  },

  // Resend
  resend: {
    apiKey: import.meta.env.VITE_RESEND_API_KEY || process.env.RESEND_API_KEY || '',
    fromEmail: 'Scout <scout@your-domain.com>',
  },

  // App
  app: {
    url: import.meta.env.VITE_APP_URL || process.env.APP_URL || 'http://localhost:5173',
    name: 'Personal Assistant',
    description: 'AI-powered email management assistant',
  },

  // Session
  session: {
    secret: import.meta.env.VITE_SESSION_SECRET || process.env.SESSION_SECRET || '',
    jwtSecret: import.meta.env.VITE_JWT_SECRET || process.env.JWT_SECRET || '',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  },

  // Trust Levels
  trust: {
    levels: [
      { level: 0, name: 'Zero', minScore: 0, description: 'Suggestions only' },
      { level: 1, name: 'Low', minScore: 20, description: 'Can archive newsletters' },
      { level: 2, name: 'Medium', minScore: 50, description: 'Can archive newsletters + mark read promos' },
      { level: 3, name: 'High', minScore: 100, description: 'Can schedule meetings, suggest replies' },
      { level: 4, name: 'Full', minScore: 200, description: 'Full autonomy' },
    ],
    scoring: {
      correctPrediction: 5,
      successfulAction: 2,
      userCorrection: -5,
      undoAction: -10,
    },
  },

  // Email Categories
  categories: {
    types: ['urgent', 'newsletter', 'promo', 'needs_reply', 'archive'] as const,
    colors: {
      urgent: 'red',
      newsletter: 'blue',
      promo: 'amber',
      needs_reply: 'purple',
      archive: 'slate',
    },
  },
};

export type Config = typeof config;