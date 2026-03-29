import { env } from '$env/dynamic/private';
import { SignJWT, jwtVerify } from 'jose';

const JWT_SECRET = env.JWT_SECRET || 'default-secret-change-in-production';
const ACTION_TOKEN_EXPIRY = '24h';
const ACTION_TOKEN_ISSUER = 'paa-email-actions';

export type EmailAction = 'archive' | 'reply' | 'mark_read' | 'not_newsletter' | 'view' | 'onboard';

export interface ActionTokenPayload {
  userId: string;
  emailId: string;
  action: EmailAction;
  iat: number;
  exp: number;
  iss: string;
}

export interface ActionTokenResult {
  valid: boolean;
  payload?: ActionTokenPayload;
  error?: string;
}

let secretKey: Uint8Array | null = null;

function getSecretKey(): Uint8Array {
  if (!secretKey) {
    secretKey = new TextEncoder().encode(JWT_SECRET);
  }
  return secretKey;
}

export async function createActionToken(
  userId: string,
  emailId: string,
  action: EmailAction
): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const expiry = now + (24 * 60 * 60);
  
  const payload: ActionTokenPayload = {
    userId,
    emailId,
    action,
    iat: now,
    exp: expiry,
    iss: ACTION_TOKEN_ISSUER,
  };
  
  const token = await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt(now)
    .setExpirationTime(ACTION_TOKEN_EXPIRY)
    .setIssuer(ACTION_TOKEN_ISSUER)
    .sign(getSecretKey());
  
  return token;
}

export async function verifyActionToken(token: string): Promise<ActionTokenResult> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey(), {
      issuer: ACTION_TOKEN_ISSUER,
    });
    
    const actionPayload: ActionTokenPayload = {
      userId: payload.userId as string,
      emailId: payload.emailId as string,
      action: payload.action as EmailAction,
      iat: payload.iat as number,
      exp: payload.exp as number,
      iss: payload.iss as string,
    };
    
    return {
      valid: true,
      payload: actionPayload,
    };
  } catch (error) {
    let errorMessage = 'Invalid token';
    
    if (error instanceof Error) {
      if (error.message.includes('expired')) {
        errorMessage = 'Token has expired';
      } else if (error.message.includes('issuer')) {
        errorMessage = 'Invalid token issuer';
      } else if (error.message.includes('signature')) {
        errorMessage = 'Invalid token signature';
      }
    }
    
    return {
      valid: false,
      error: errorMessage,
    };
  }
}

export function createActionTokenSync(
  userId: string,
  emailId: string,
  action: EmailAction
): string {
  const crypto = require('crypto');
  const now = Math.floor(Date.now() / 1000);
  const expiry = now + (24 * 60 * 60);
  
  const payload = JSON.stringify({
    userId,
    emailId,
    action,
    iat: now,
    exp: expiry,
    iss: ACTION_TOKEN_ISSUER,
  });
  
  const base64Payload = Buffer.from(payload).toString('base64url');
  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(base64Payload)
    .digest('base64url');
  
  return `${base64Payload}.${signature}`;
}

export function verifyActionTokenSync(token: string): ActionTokenResult {
  try {
    const [base64Payload, signature] = token.split('.');
    
    if (!base64Payload || !signature) {
      return { valid: false, error: 'Invalid token format' };
    }
    
    const crypto = require('crypto');
    const expectedSignature = crypto
      .createHmac('sha256', JWT_SECRET)
      .update(base64Payload)
      .digest('base64url');
    
    const signatureBuffer = Buffer.from(signature, 'base64url');
    const expectedBuffer = Buffer.from(expectedSignature, 'base64url');
    
    if (signatureBuffer.length !== expectedBuffer.length || 
        !crypto.timingSafeEqual(signatureBuffer, expectedBuffer)) {
      return { valid: false, error: 'Invalid token signature' };
    }
    
    const payload: ActionTokenPayload = JSON.parse(
      Buffer.from(base64Payload, 'base64url').toString('utf-8')
    );
    
    const now = Math.floor(Date.now() / 1000);
    
    if (payload.exp && payload.exp < now) {
      return { valid: false, error: 'Token has expired' };
    }
    
    if (payload.iss !== ACTION_TOKEN_ISSUER) {
      return { valid: false, error: 'Invalid token issuer' };
    }
    
    return {
      valid: true,
      payload,
    };
  } catch {
    return {
      valid: false,
      error: 'Invalid token',
    };
  }
}

export { type ActionTokenPayload };