import { google } from 'googleapis';

export interface GoogleTokens {
  access_token: string;
  refresh_token: string;
  expiry_date: number;
  token_type: string;
  scope: string;
}

export interface GoogleUser {
  id: string;
  email: string;
  name: string;
  picture?: string;
}

const SCOPES = [
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/gmail.modify',
  'https://www.googleapis.com/auth/userinfo.email',
  'https://www.googleapis.com/auth/userinfo.profile'
];

export function getOAuth2Client(redirectUri: string): InstanceType<typeof google.auth.OAuth2> {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error('GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET must be set');
  }

  return new google.auth.OAuth2(clientId, clientSecret, redirectUri);
}

export function getAuthUrl(redirectUri: string, state?: string): string {
  const oauth2Client = getOAuth2Client(redirectUri);
  
  const options: Parameters<typeof oauth2Client.generateAuthUrl>[0] = {
    access_type: 'offline',
    scope: SCOPES,
    prompt: 'consent',
    include_granted_scopes: true
  };

  if (state) {
    options.state = state;
  }

  return oauth2Client.generateAuthUrl(options);
}

export async function getTokensFromCode(code: string, redirectUri: string): Promise<GoogleTokens> {
  const oauth2Client = getOAuth2Client(redirectUri);
  const { tokens } = await oauth2Client.getToken(code);
  
  return {
    access_token: tokens.access_token!,
    refresh_token: tokens.refresh_token!,
    expiry_date: tokens.expiry_date!,
    token_type: tokens.token_type!,
    scope: tokens.scope!
  };
}

export async function refreshAccessToken(refreshToken: string, redirectUri: string): Promise<GoogleTokens> {
  const oauth2Client = getOAuth2Client(redirectUri);
  oauth2Client.setCredentials({ refresh_token: refreshToken });
  
  const { credentials } = await oauth2Client.refreshAccessToken();
  
  return {
    access_token: credentials.access_token!,
    refresh_token: credentials.refresh_token!,
    expiry_date: credentials.expiry_date!,
    token_type: credentials.token_type!,
    scope: credentials.scope!
  };
}

export async function getUserInfo(accessToken: string): Promise<GoogleUser> {
  const oauth2Client = getOAuth2Client('');
  oauth2Client.setCredentials({ access_token: accessToken });
  
  const oauth2 = google.oauth2({ version: 'v2', auth: oauth2Client });
  const { data } = await oauth2.userinfo.get();
  
  return {
    id: data.id!,
    email: data.email!,
    name: data.name!,
    picture: data.picture
  };
}

export interface ScoutOSMemory {
  set: (userId: string, key: string, value: unknown) => Promise<void>;
  get: (userId: string, key: string) => Promise<unknown>;
  delete: (userId: string, key: string) => Promise<void>;
}

export const scoutos: ScoutOSMemory = {
  async set(userId: string, key: string, value: unknown): Promise<void> {
    console.log(`[ScoutOS Mock] Setting ${key} for user ${userId}`);
    console.log(`[ScoutOS Mock] Value:`, JSON.stringify(value));
  },
  
  async get(userId: string, key: string): Promise<unknown> {
    console.log(`[ScoutOS Mock] Getting ${key} for user ${userId}`);
    return null;
  },
  
  async delete(userId: string, key: string): Promise<void> {
    console.log(`[ScoutOS Mock] Deleting ${key} for user ${userId}`);
  }
};

export async function storeTokens(userId: string, tokens: GoogleTokens): Promise<void> {
  await scoutos.set(userId, 'google_tokens', tokens);
}

export async function getStoredTokens(userId: string): Promise<GoogleTokens | null> {
  const tokens = await scoutos.get(userId, 'google_tokens') as GoogleTokens | null;
  return tokens;
}

export async function deleteStoredTokens(userId: string): Promise<void> {
  await scoutos.delete(userId, 'google_tokens');
}