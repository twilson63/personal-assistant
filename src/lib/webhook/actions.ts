import { gmail } from '@googleapis/gmail';
import { getStoredTokens, scoutos } from '../auth/google';
import type { TrustLevel } from '../agent/types';

export interface ActionResult {
  success: boolean;
  error?: string;
  data?: Record<string, unknown>;
}

export interface UserTrustData {
  level: TrustLevel;
  actionsTaken: number;
  lastAction?: string;
}

async function getGmailClient(userId: string) {
  const tokens = await getStoredTokens(userId);
  
  if (!tokens) {
    throw new Error('No tokens found for user');
  }
  
  const auth = {
    getClient: async () => ({
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      expiryDate: tokens.expiry_date,
    })
  };
  
  return gmail({ version: 'v1', auth });
}

export async function markAsRead(userId: string, emailId: string): Promise<ActionResult> {
  try {
    const gmailClient = await getGmailClient(userId);
    
    await gmailClient.users.messages.modify({
      userId: 'me',
      id: emailId,
      requestBody: {
        removeLabelIds: ['UNREAD']
      }
    });
    
    await recordAction(userId, emailId, 'mark_read');
    await updateTrustScore(userId, 'mark_read');
    
    return { success: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return { success: false, error: message };
  }
}

export async function archiveEmail(userId: string, emailId: string): Promise<ActionResult> {
  try {
    const gmailClient = await getGmailClient(userId);
    
    await gmailClient.users.messages.modify({
      userId: 'me',
      id: emailId,
      requestBody: {
        removeLabelIds: ['INBOX']
      }
    });
    
    await recordAction(userId, emailId, 'archive');
    await updateTrustScore(userId, 'archive');
    
    return { success: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return { success: false, error: message };
  }
}

export async function createDraftReply(
  userId: string,
  emailId: string,
  replyText: string
): Promise<ActionResult> {
  try {
    const gmailClient = await getGmailClient(userId);
    
    const message = await gmailClient.users.messages.get({
      userId: 'me',
      id: emailId
    });
    
    const headers = message.data.payload?.headers || [];
    const subject = headers.find(h => h.name === 'Subject')?.value || '';
    const from = headers.find(h => h.name === 'From')?.value || '';
    const to = headers.find(h => h.name === 'To')?.value || '';
    const messageId = headers.find(h => h.name === 'Message-ID')?.value || '';
    const references = headers.find(h => h.name === 'References')?.value || '';
    
    const replySubject = subject.startsWith('Re:') ? subject : `Re: ${subject}`;
    
    const rawMessage = [
      `To: ${from}`,
      `Subject: ${replySubject}`,
      `In-Reply-To: ${messageId}`,
      `References: ${references} ${messageId}`.trim(),
      'Content-Type: text/plain; charset=utf-8',
      '',
      replyText
    ].join('\r\n');
    
    const encoder = new TextEncoder();
    const encoded = btoa(String.fromCharCode(...encoder.encode(rawMessage)));
    
    const draft = await gmailClient.users.drafts.create({
      userId: 'me',
      requestBody: {
        message: {
          raw: encoded
        }
      }
    });
    
    await recordAction(userId, emailId, 'reply');
    await updateTrustScore(userId, 'reply');
    
    return {
      success: true,
      data: {
        draftId: draft.data.id,
        draftUrl: `https://mail.google.com/mail/#drafts/${draft.data.id}`
      }
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return { success: false, error: message };
  }
}

export async function notNewsletter(userId: string, emailId: string): Promise<ActionResult> {
  try {
    await recordFeedback(userId, emailId, 'not_newsletter');
    await updateTrustScore(userId, 'not_newsletter');
    
    return { success: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return { success: false, error: message };
  }
}

export async function notPromo(userId: string, emailId: string): Promise<ActionResult> {
  try {
    await recordFeedback(userId, emailId, 'not_promo');
    await updateTrustScore(userId, 'not_promo');
    
    return { success: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return { success: false, error: message };
  }
}

async function recordAction(
  userId: string,
  emailId: string,
  action: string
): Promise<void> {
  const memoryKey = `email_action_${emailId}_${action}`;
  await scoutos.set(userId, memoryKey, {
    action,
    emailId,
    timestamp: Date.now()
  });
  
  const historyKey = 'action_history';
  const history = await scoutos.get(userId, historyKey) as Array<{
    action: string;
    emailId: string;
    timestamp: number;
  }> || [];
  
  history.push({ action, emailId, timestamp: Date.now() });
  const trimmedHistory = history.slice(-100);
  
  await scoutos.set(userId, historyKey, trimmedHistory);
}

async function recordFeedback(
  userId: string,
  emailId: string,
  feedbackType: string
): Promise<void> {
  const feedbackKey = `feedback_${feedbackType}`;
  const feedbackHistory = await scoutos.get(userId, feedbackKey) as Array<{
    emailId: string;
    timestamp: number;
  }> || [];
  
  feedbackHistory.push({ emailId, timestamp: Date.now() });
  
  await scoutos.set(userId, feedbackKey, feedbackHistory.slice(-50));
  
  const learningKey = 'agent_learning';
  const learning = await scoutos.get(userId, learningKey) as Record<string, unknown> || {};
  
  learning[feedbackType] = ((learning[feedbackType] as number) || 0) + 1;
  
  await scoutos.set(userId, learningKey, learning);
}

async function updateTrustScore(
  userId: string,
  action: string
): Promise<void> {
  const trustKey = 'user_trust';
  const trustData = await scoutos.get(userId, trustKey) as UserTrustData || {
    level: 'low' as TrustLevel,
    actionsTaken: 0
  };
  
  trustData.actionsTaken += 1;
  trustData.lastAction = action;
  
  if (trustData.actionsTaken >= 100 && trustData.level === 'medium') {
    trustData.level = 'high';
  } else if (trustData.actionsTaken >= 50 && trustData.level === 'low') {
    trustData.level = 'medium';
  } else if (trustData.actionsTaken >= 200 && trustData.level === 'high') {
    trustData.level = 'full';
  }
  
  await scoutos.set(userId, trustKey, trustData);
}

export async function getUserTrustLevel(userId: string): Promise<TrustLevel> {
  const trustKey = 'user_trust';
  const trustData = await scoutos.get(userId, trustKey) as UserTrustData | null;
  
  return trustData?.level || 'low';
}