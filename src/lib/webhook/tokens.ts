import * as jose from 'jose';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production';

export interface ActionTokenPayload {
  userId: string;
  emailId: string;
  action: 'mark_read' | 'archive' | 'reply' | 'not_newsletter' | 'not_promo';
  timestamp: number;
}

export async function createActionToken(
  userId: string,
  emailId: string,
  action: ActionTokenPayload['action']
): Promise<string> {
  const payload: ActionTokenPayload = {
    userId,
    emailId,
    action,
    timestamp: Date.now()
  };
  
  const secret = new TextEncoder().encode(JWT_SECRET);
  
  return await new jose.SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .sign(secret);
}

export async function verifyActionToken(token: string): Promise<ActionTokenPayload | null> {
  try {
    const secret = new TextEncoder().encode(JWT_SECRET);
    
    const { payload } = await jose.jwtVerify(token, secret) as { payload: ActionTokenPayload };
    
    const tokenAge = Date.now() - payload.timestamp;
    const maxAge = 7 * 24 * 60 * 60 * 1000;
    
    if (tokenAge > maxAge) {
      return null;
    }
    
    return payload;
  } catch {
    return null;
  }
}

export async function createUnsubscribeToken(
  userId: string,
  senderEmail: string
): Promise<string> {
  const payload = {
    userId,
    senderEmail,
    type: 'unsubscribe' as const,
    timestamp: Date.now()
  };
  
  const secret = new TextEncoder().encode(JWT_SECRET);
  
  return await new jose.SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .sign(secret);
}

export interface UnsubscribeTokenPayload {
  userId: string;
  senderEmail: string;
  type: 'unsubscribe';
  timestamp: number;
}

export async function verifyUnsubscribeToken(token: string): Promise<UnsubscribeTokenPayload | null> {
  try {
    const secret = new TextEncoder().encode(JWT_SECRET);
    
    const { payload } = await jose.jwtVerify(token, secret) as { payload: UnsubscribeTokenPayload };
    
    if (payload.type !== 'unsubscribe') {
      return null;
    }
    
    const tokenAge = Date.now() - payload.timestamp;
    const maxAge = 30 * 24 * 60 * 60 * 1000;
    
    if (tokenAge > maxAge) {
      return null;
    }
    
    return payload;
  } catch {
    return null;
  }
}