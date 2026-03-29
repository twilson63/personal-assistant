import { json } from '@sveltejs/kit';
import type { RequestHandler } from '@sveltejs/kit';
import { verifyActionToken } from '$lib/webhook/tokens';
import {
  markAsRead,
  archiveEmail,
  createDraftReply,
  notNewsletter,
  notPromo
} from '$lib/webhook/actions';
import { scoutos } from '$lib/auth/google';

export const POST: RequestHandler = async ({ request }) => {
  try {
    const body = await request.json();
    const { token, action, data } = body;
    
    if (!token) {
      return json({ success: false, error: 'Missing token' }, { status: 400 });
    }
    
    const payload = await verifyActionToken(token);
    
    if (!payload) {
      return json({ success: false, error: 'Invalid or expired token' }, { status: 401 });
    }
    
    const { userId, emailId, action: tokenAction } = payload;
    
    if (action && action !== tokenAction) {
      return json({ success: false, error: 'Action mismatch' }, { status: 400 });
    }
    
    let result;
    
    switch (tokenAction) {
      case 'mark_read':
        result = await markAsRead(userId, emailId);
        break;
        
      case 'archive':
        result = await archiveEmail(userId, emailId);
        break;
        
      case 'reply':
        const replyText = data?.replyText;
        if (!replyText) {
          return json({ success: false, error: 'Missing reply text' }, { status: 400 });
        }
        result = await createDraftReply(userId, emailId, replyText);
        break;
        
      case 'not_newsletter':
        result = await notNewsletter(userId, emailId);
        break;
        
      case 'not_promo':
        result = await notPromo(userId, emailId);
        break;
        
      default:
        return json({ 
          success: false, 
          error: `Unknown action: ${tokenAction}` 
        }, { status: 400 });
    }
    
    const logKey = `webhook_log_${Date.now()}`;
    await scoutos.set(userId, logKey, {
      action: tokenAction,
      emailId,
      result,
      timestamp: Date.now(),
      source: 'action_webhook'
    });
    
    return json(result);
    
  } catch (error) {
    console.error('Webhook action error:', error);
    const message = error instanceof Error ? error.message : 'Internal server error';
    return json({ success: false, error: message }, { status: 500 });
  }
};

export const GET: RequestHandler = async ({ url }) => {
  const token = url.searchParams.get('token');
  const action = url.searchParams.get('action');
  const dataParam = url.searchParams.get('data');
  
  if (!token) {
    return json({ success: false, error: 'Missing token' }, { status: 400 });
  }
  
  const payload = await verifyActionToken(token);
  
  if (!payload) {
    return json({ success: false, error: 'Invalid or expired token' }, { status: 401 });
  }
  
  const { userId, emailId, action: tokenAction } = payload;
  
  if (action && action !== tokenAction) {
    return json({ success: false, error: 'Action mismatch' }, { status: 400 });
  }
  
  let result;
  let data: Record<string, unknown> | undefined;
  
  if (dataParam) {
    try {
      data = JSON.parse(dataParam);
    } catch {
      data = undefined;
    }
  }
  
  switch (tokenAction) {
    case 'mark_read':
      result = await markAsRead(userId, emailId);
      break;
      
    case 'archive':
      result = await archiveEmail(userId, emailId);
      break;
      
    case 'reply':
      const replyText = data?.replyText as string | undefined;
      if (!replyText) {
        return json({ success: false, error: 'Missing reply text' }, { status: 400 });
      }
      result = await createDraftReply(userId, emailId, replyText);
      break;
      
    case 'not_newsletter':
      result = await notNewsletter(userId, emailId);
      break;
      
    case 'not_promo':
      result = await notPromo(userId, emailId);
      break;
      
    default:
      return json({ 
        success: false, 
        error: `Unknown action: ${tokenAction}` 
      }, { status: 400 });
  }
  
  const logKey = `webhook_log_${Date.now()}`;
  await scoutos.set(userId, logKey, {
    action: tokenAction,
    emailId,
    result,
    timestamp: Date.now(),
    source: 'action_webhook_get'
  });
  
  return json(result);
};