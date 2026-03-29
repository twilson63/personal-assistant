import { json, redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getTokensFromCode, getUserInfo, storeTokens } from '$lib/auth/google';
import { createSession, setSessionCookie } from '$lib/auth/session';

export const GET: RequestHandler = async ({ url, cookies }) => {
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const error = url.searchParams.get('error');
  
  if (error) {
    console.error('OAuth error:', error);
    throw redirect(302, '/auth/error?error=' + encodeURIComponent(error));
  }
  
  if (!code || !state) {
    throw redirect(302, '/auth/error?error=missing_parameters');
  }
  
  const storedState = cookies.get('oauth_state');
  if (storedState !== state) {
    throw redirect(302, '/auth/error?error=invalid_state');
  }
  
  cookies.delete('oauth_state', { path: '/' });
  
  try {
    const redirectUri = `${url.origin}/api/auth/callback`;
    const tokens = await getTokensFromCode(code, redirectUri);
    
    const userData = await getUserInfo(tokens.access_token);
    
    await storeTokens(userData.id, tokens);
    
    const sessionToken = await createSession(userData.id, userData);
    
    setSessionCookie(cookies, sessionToken);
    
    throw redirect(302, '/');
  } catch (err) {
    console.error('OAuth callback error:', err);
    throw redirect(302, '/auth/error?error=auth_failed');
  }
};