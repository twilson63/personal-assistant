import { json, redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getAuthUrl } from '$lib/auth/google';

export const GET: RequestHandler = async ({ url, cookies }) => {
  try {
    const redirectUri = `${url.origin}/api/auth/callback`;
    const state = crypto.randomUUID();
    
    cookies.set('oauth_state', state, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 600,
      path: '/'
    });
    
    const authUrl = getAuthUrl(redirectUri, state);
    
    throw redirect(302, authUrl);
  } catch (error) {
    if (error instanceof Response) {
      throw error;
    }
    return json({ error: 'Failed to initiate OAuth flow' }, { status: 500 });
  }
};