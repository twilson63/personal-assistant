import { json, type RequestHandler } from '@sveltejs/kit';
import { resendClient, type EmailOptions } from '$lib/email/resend-client';
import { renderDailySummary, renderDailySummaryText } from '$lib/email/templates/daily-summary';
import { createActionToken } from '$lib/email/action-tokens';
import { env } from '$env/dynamic/private';

const FROM_EMAIL = env.FROM_EMAIL || 'noreply@paa.dev';
const APP_URL = env.APP_URL || 'http://localhost:5173';

interface EmailData {
  id: string;
  from: string;
  fromEmail: string;
  subject: string;
  preview: string;
  receivedAt: string;
}

interface SendSummaryRequest {
  userId: string;
  userEmail: string;
  userName?: string;
  emails: EmailData[];
  trustLevel: number;
  timeSaved: number;
  urgentCount: number;
  autoArchivedCount: number;
}

function transformEmails(emails: EmailData[]): { id: string; from: string; fromEmail: string; subject: string; preview: string; receivedAt: Date; actionUrl: string }[] {
  return emails.map(email => ({
    ...email,
    receivedAt: new Date(email.receivedAt),
    actionUrl: `${APP_URL}/api/email/action`,
  }));
}

export const POST: RequestHandler = async ({ request }) => {
  try {
    const data: SendSummaryRequest = await request.json();
    
    if (!data.userId || !data.userEmail) {
      return json({ 
        success: false, 
        error: 'userId and userEmail are required' 
      }, { status: 400 });
    }
    
    if (!RESEND_API_KEY && !env.RESEND_API_KEY) {
      return json({ 
        success: false, 
        error: 'Email service not configured' 
      }, { status: 503 });
    }
    
    const emails = transformEmails(data.emails);
    
    const html = await generateHTML(data, emails);
    const text = generateText(data, emails);
    
    const emailOptions: EmailOptions = {
      to: data.userEmail,
      from: FROM_EMAIL,
      subject: `Daily Summary - ${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}`,
      html,
      text,
      tags: [
        { name: 'type', value: 'daily-summary' },
        { name: 'userId', value: data.userId },
      ],
    };
    
    const result = await resendClient.send(emailOptions);
    
    return json({ 
      success: true, 
      emailId: result.id,
      timestamp: result.created_at,
    });
    
  } catch (error) {
    console.error('Error sending daily summary:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    
    return json({ 
      success: false, 
      error: errorMessage 
    }, { status: 500 });
  }
};

async function generateHTML(
  data: SendSummaryRequest, 
  emails: { id: string; from: string; fromEmail: string; subject: string; preview: string; receivedAt: Date; actionUrl: string }[]
): Promise<string> {
  const emailsWithTokens = emails.map(email => ({
    ...email,
    actionUrl: `${email.actionUrl}?token=${createActionTokenSync(data.userId, email.id, 'view')}`
  }));
  
  return renderDailySummary(
    emailsWithTokens,
    data.trustLevel,
    data.timeSaved,
    data.urgentCount,
    data.autoArchivedCount,
    data.userId
  );
}

function generateText(
  data: SendSummaryRequest, 
  emails: { id: string; from: string; fromEmail: string; subject: string; preview: string; receivedAt: Date; actionUrl: string }[]
): string {
  return renderDailySummaryText(
    emails,
    data.trustLevel,
    data.timeSaved,
    data.urgentCount,
    data.autoArchivedCount
  );
}

function createActionTokenSync(userId: string, emailId: string, action: string): string {
  const crypto = require('crypto');
  const secret = env.JWT_SECRET || 'default-secret-change-in-production';
  
  const payload = JSON.stringify({
    userId,
    emailId,
    action,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60),
  });
  
  const base64Payload = Buffer.from(payload).toString('base64url');
  const signature = crypto
    .createHmac('sha256', secret)
    .update(base64Payload)
    .digest('base64url');
  
  return `${base64Payload}.${signature}`;
}

export const GET: RequestHandler = async () => {
  return json({ 
    endpoint: 'send-summary',
    methods: ['POST'],
    description: 'Send daily email summary to user',
    requiredFields: ['userId', 'userEmail', 'emails', 'trustLevel', 'timeSaved'],
  });
};