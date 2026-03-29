import type { Cookies } from '@sveltejs/kit';
import { SignJWT, jwtVerify } from 'jose';

export interface SessionData {
  userId: string;
  email: string;
  name: string;
  picture?: string;
}

const SESSION_COOKIE_NAME = 'session';
const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000;

async function getSecretKey(): Promise<Uint8Array> {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error('SESSION_SECRET must be set');
  }
  return new TextEncoder().encode(secret);
}

export async function createSession(userId: string, userData: { email: string; name: string; picture?: string }): Promise<string> {
  const secret = await getSecretKey();
  const payload: SessionData = {
    userId,
    email: userData.email,
    name: userData.name,
    picture: userData.picture
  };
  
  const token = await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret);
  
  return token;
}

export async function verifySession(token: string): Promise<SessionData | null> {
  try {
    const secret = await getSecretKey();
    const { payload } = await jwtVerify(token, secret);
    
    return {
      userId: payload.userId as string,
      email: payload.email as string,
      name: payload.name as string,
      picture: payload.picture as string | undefined
    };
  } catch {
    return null;
  }
}

export function setSessionCookie(cookies: Cookies, token: string): void {
  cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: SESSION_DURATION / 1000,
    path: '/'
  });
}

export function getSessionFromCookie(cookies: Cookies): Promise<SessionData | null> {
  const token = cookies.get(SESSION_COOKIE_NAME);
  
  if (!token) {
    return Promise.resolve(null);
  }
  
  return verifySession(token);
}

export function clearSessionCookie(cookies: Cookies): void {
  cookies.delete(SESSION_COOKIE_NAME, {
    path: '/',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax'
  });
}

export async function requireSession(cookies: Cookies): Promise<SessionData> {
  const session = await getSessionFromCookie(cookies);
  
  if (!session) {
    throw new Error('No valid session');
  }
  
  return session;
}