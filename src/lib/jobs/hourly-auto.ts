import { gmail } from '@googleapis/gmail';
import { getStoredTokens, scoutos } from '../auth/google';
import { getUserTrustLevel } from '../webhook/actions';
import type { TrustLevel } from '../agent/types';

interface EmailSummary {
  id: string;
  threadId: string;
  sender: string;
  subject: string;
  category: 'newsletter' | 'promo' | 'important' | 'other';
  confidence: number;
}

interface AutonomousAction {
  emailId: string;
  action: 'archive' | 'mark_read';
  reason: string;
  timestamp: number;
}

const AUTONOMOUS_ACTION_CONFIG: Record<TrustLevel, {
  canArchive: boolean;
  canMarkRead: boolean;
  maxActionsPerHour: number;
}> = {
  low: {
    canArchive: false,
    canMarkRead: false,
    maxActionsPerHour: 0
  },
  medium: {
    canArchive: true,
    canMarkRead: true,
    maxActionsPerHour: 10
  },
  high: {
    canArchive: true,
    canMarkRead: true,
    maxActionsPerHour: 50
  },
  full: {
    canArchive: true,
    canMarkRead: true,
    maxActionsPerHour: 100
  }
};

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

async function getUnprocessedEmails(
  userId: string,
  gmailClient: ReturnType<typeof gmail>
): Promise<EmailSummary[]> {
  const processedKey = 'processed_emails';
  const processed = await scoutos.get(userId, processedKey) as Set<string> || new Set();
  
  const response = await gmailClient.users.messages.list({
    userId: 'me',
    labelIds: ['INBOX', 'UNREAD'],
    maxResults: 50
  });
  
  const messages = response.data.messages || [];
  const emails: EmailSummary[] = [];
  
  for (const message of messages) {
    if (!message.id) continue;
    
    if (processed instanceof Set && processed.has(message.id)) {
      continue;
    }
    
    const detail = await gmailClient.users.messages.get({
      userId: 'me',
      id: message.id,
      format: 'metadata',
      metadataHeaders: ['From', 'Subject']
    });
    
    const headers = detail.data.payload?.headers || [];
    const from = headers.find(h => h.name === 'From')?.value || '';
    const subject = headers.find(h => h.name === 'Subject')?.value || '';
    
    const category = await categorizeEmail(userId, from, subject, detail.data.snippet || '');
    
    emails.push({
      id: message.id,
      threadId: message.threadId || '',
      sender: from,
      subject,
      category: category.category,
      confidence: category.confidence
    });
  }
  
  return emails;
}

async function categorizeEmail(
  userId: string,
  sender: string,
  subject: string,
  snippet: string
): Promise<{ category: EmailSummary['category']; confidence: number }> {
  const preferences = await scoutos.get(userId, 'user_preferences') as {
    trusted_senders?: string[];
    blocked_senders?: string[];
  } || {};
  
  const lowerSender = sender.toLowerCase();
  
  if (preferences.blocked_senders?.some(s => lowerSender.includes(s.toLowerCase()))) {
    return { category: 'other', confidence: 0.95 };
  }
  
  if (preferences.trusted_senders?.some(s => lowerSender.includes(s.toLowerCase()))) {
    return { category: 'important', confidence: 0.9 };
  }
  
  const newsletterKeywords = ['newsletter', 'unsubscribe', 'opt-out', 'digest', 'weekly'];
  const promoKeywords = ['sale', 'discount', 'offer', 'deal', 'limited time', 'promo'];
  
  const text = `${subject} ${snippet}`.toLowerCase();
  
  const newsletterScore = newsletterKeywords.filter(k => text.includes(k)).length;
  const promoScore = promoKeywords.filter(k => text.includes(k)).length;
  
  const learningData = await scoutos.get(userId, 'agent_learning') as {
    not_newsletter?: number;
    not_promo?: number;
  } || {};
  
  const notNewsletterCount = learningData.not_newsletter || 0;
  const notPromoCount = learningData.not_promo || 0;
  
  if (newsletterScore >= 2 && notNewsletterCount < 5) {
    return { category: 'newsletter', confidence: Math.min(0.8 + newsletterScore * 0.05, 0.95) };
  }
  
  if (promoScore >= 2 && notPromoCount < 5) {
    return { category: 'promo', confidence: Math.min(0.75 + promoScore * 0.05, 0.92) };
  }
  
  return { category: 'other', confidence: 0.5 };
}

async function processEmailAutonomously(
  userId: string,
  email: EmailSummary,
  gmailClient: ReturnType<typeof gmail>
): Promise<AutonomousAction | null> {
  const trustLevel = await getUserTrustLevel(userId);
  const config = AUTONOMOUS_ACTION_CONFIG[trustLevel];
  
  if (config.maxActionsPerHour === 0) {
    return null;
  }
  
  const hourKey = `autonomous_actions_${new Date().toISOString().slice(0, 13)}`;
  const hourActions = await scoutos.get(userId, hourKey) as number || 0;
  
  if (hourActions >= config.maxActionsPerHour) {
    return null;
  }
  
  let action: 'archive' | 'mark_read' | null = null;
  let reason = '';
  
  if (email.category === 'newsletter' && email.confidence >= 0.85) {
    if (config.canArchive) {
      action = 'archive';
      reason = `Newsletter with ${Math.round(email.confidence * 100)}% confidence`;
    }
  } else if (email.category === 'promo' && email.confidence >= 0.90) {
    if (config.canArchive) {
      action = 'archive';
      reason = `Promotional with ${Math.round(email.confidence * 100)}% confidence`;
    }
  }
  
  if (!action) {
    return null;
  }
  
  try {
    if (action === 'archive') {
      await gmailClient.users.messages.modify({
        userId: 'me',
        id: email.id,
        requestBody: {
          removeLabelIds: ['INBOX']
        }
      });
    } else if (action === 'mark_read') {
      await gmailClient.users.messages.modify({
        userId: 'me',
        id: email.id,
        requestBody: {
          removeLabelIds: ['UNREAD']
        }
      });
    }
    
    const autonomousAction: AutonomousAction = {
      emailId: email.id,
      action,
      reason,
      timestamp: Date.now()
    };
    
    const logKey = 'autonomous_actions_history';
    const history = await scoutos.get(userId, logKey) as AutonomousAction[] || [];
    history.push(autonomousAction);
    await scoutos.set(userId, logKey, history.slice(-200));
    
    await scoutos.set(userId, hourKey, hourActions + 1);
    
    const processedKey = 'processed_emails';
    const processed = await scoutos.get(userId, processedKey) as Set<string> || new Set();
    if (processed instanceof Set) {
      processed.add(email.id);
      await scoutos.set(userId, processedKey, processed);
    }
    
    console.log(`[Hourly Job] User ${userId}: ${action} email ${email.id} - ${reason}`);
    
    return autonomousAction;
    
  } catch (error) {
    console.error(`[Hourly Job] Error processing email ${email.id} for user ${userId}:`, error);
    return null;
  }
}

export async function runHourlyJob(userId: string): Promise<{
  processed: number;
  actions: AutonomousAction[];
}> {
  try {
    console.log(`[Hourly Job] Starting for user ${userId}`);
    
    const gmailClient = await getGmailClient(userId);
    const emails = await getUnprocessedEmails(userId, gmailClient);
    
    console.log(`[Hourly Job] Found ${emails.length} unprocessed emails for user ${userId}`);
    
    const actions: AutonomousAction[] = [];
    
    for (const email of emails) {
      const action = await processEmailAutonomously(userId, email, gmailClient);
      if (action) {
        actions.push(action);
      }
    }
    
    console.log(`[Hourly Job] Completed for user ${userId}: ${actions.length} actions taken`);
    
    return {
      processed: emails.length,
      actions
    };
    
  } catch (error) {
    console.error(`[Hourly Job] Error for user ${userId}:`, error);
    throw error;
  }
}

export async function runForAllUsers(): Promise<Map<string, {
  processed: number;
  actions: AutonomousAction[];
}>> {
  const users = await scoutos.get('system', 'registered_users') as string[] || [];
  
  const results = new Map<string, {
    processed: number;
    actions: AutonomousAction[];
  }>();
  
  for (const userId of users) {
    try {
      const result = await runHourlyJob(userId);
      results.set(userId, result);
    } catch (error) {
      console.error(`[Hourly Job] Failed for user ${userId}:`, error);
      results.set(userId, { processed: 0, actions: [] });
    }
  }
  
  return results;
}