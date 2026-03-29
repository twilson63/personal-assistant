import { json, redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { clearSessionCookie, getSessionFromCookie } from '$lib/auth/session';
import { deleteStoredTokens } from '$lib/auth/google';

export const POST: RequestHandler = async ({ cookies }) => {
  const session = await getSessionFromCookie(cookies);
  
  if (session) {
    await deleteStoredTokens(session.userId);
  }
  
  clearSessionCookie(cookies);
  
  return json({ success: true });
};

export const GET: RequestHandler = async ({ cookies }) => {
  const session = await getSessionFromCookie(cookies);
  
  if (session) {
    await deleteStoredTokens(session.userId);
  }
  
  clearSessionCookie(cookies);
  
  throw redirect(302, '/');
};