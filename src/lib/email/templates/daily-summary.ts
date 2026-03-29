import type { UserEmail } from '../types';
import { createActionToken } from '../action-tokens';
import { env } from '$env/dynamic/private';

const APP_URL = env.APP_URL || 'http://localhost:5173';

interface EmailItem {
  id: string;
  from: string;
  fromEmail: string;
  subject: string;
  preview: string;
  receivedAt: Date;
  threadId?: string;
  actionUrl: string;
}

interface DailySummaryData {
  userEmails: EmailItem[];
  trustLevel: number;
  timeSaved: number;
  urgentCount: number;
  autoArchivedCount: number;
}

function formatTimeSaved(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} minutes`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return remainingMinutes > 0 
    ? `${hours}h ${remainingMinutes}m`
    : `${hours} hours`;
}

function getTrustLevelColor(level: number): string {
  const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#10b981'];
  return colors[Math.min(level, colors.length - 1)];
}

function getTrustLevelLabel(level: number): string {
  const labels = ['New', 'Growing', 'Established', 'Trusted', 'Expert'];
  return labels[Math.min(level, labels.length - 1)];
}

function formatDate(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffHours = diffMs / (1000 * 60 * 60);
  
  if (diffHours < 24) {
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  }
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + '...';
}

function renderTrustDots(level: number): string {
  const totalDots = 5;
  const filledDots = Math.min(level + 1, totalDots);
  
  let html = '<div style="display: flex; gap: 4px; align-items: center;">';
  
  for (let i = 0; i < totalDots; i++) {
    const isFilled = i < filledDots;
    const color = isFilled ? getTrustLevelColor(level) : '#e5e7eb';
    html += `<div style="width: 8px; height: 8px; border-radius: 50%; background-color: ${color};"></div>`;
  }
  
  html += '</div>';
  return html;
}

function renderActionButtons(email: EmailItem): string {
  const actions = [
    { name: 'Archive', action: 'archive', color: '#6b7280' },
    { name: 'Reply', action: 'reply', color: '#3b82f6' },
    { name: 'Mark Read', action: 'mark_read', color: '#10b981' },
  ];
  
  let html = '<div style="display: flex; gap: 8px; flex-wrap: wrap; margin-top: 12px;">';
  
  for (const act of actions) {
    html += `
      <a href="${email.actionUrl}&action=${act.action}" 
         style="display: inline-block; padding: 6px 12px; border-radius: 4px; 
                background-color: ${act.color}; color: white; text-decoration: none;
                font-size: 12px; font-weight: 500;">
        ${act.name}
      </a>
    `;
  }
  
  html += '</div>';
  return html;
}

function renderEmailItem(email: EmailItem): string {
  return `
    <div style="padding: 16px; border: 1px solid #e5e7eb; border-radius: 8px; margin-bottom: 12px; background-color: #ffffff;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
        <div style="flex: 1;">
          <div style="font-weight: 600; color: #111827; font-size: 14px;">
            ${truncateText(email.from, 30)}
          </div>
          <div style="color: #6b7280; font-size: 12px;">
            ${email.fromEmail}
          </div>
        </div>
        <div style="color: #9ca3af; font-size: 12px;">
          ${formatDate(email.receivedAt)}
        </div>
      </div>
      <div style="font-weight: 600; color: #374151; font-size: 15px; margin-bottom: 4px;">
        ${truncateText(email.subject, 60)}
      </div>
      <div style="color: #6b7280; font-size: 13px; line-height: 1.4;">
        ${truncateText(email.preview, 150)}
      </div>
      ${renderActionButtons(email)}
    </div>
  `;
}

function renderUrgentEmails(emails: EmailItem[]): string {
  if (emails.length === 0) {
    return `
      <div style="padding: 24px; text-align: center; color: #6b7280; background-color: #f9fafb; border-radius: 8px;">
        <div style="font-size: 24px; margin-bottom: 8px;">✨</div>
        <div>No urgent emails today!</div>
      </div>
    `;
  }
  
  return emails.map(email => renderEmailItem(email)).join('\n');
}

function getStyles(): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
      <style>
        @media screen and (max-width: 600px) {
          .container { width: 100% !important; padding: 16px !important; }
          .email-item { padding: 12px !important; }
          .action-buttons { flex-direction: column !important; }
          .stat-box { width: 100% !important; margin-bottom: 8px !important; }
        }
      </style>
    </head>
  `;
}

function renderStats(timeSaved: number, autoArchivedCount: number, trustLevel: number): string {
  return `
    <div style="display: flex; gap: 16px; margin-bottom: 24px; flex-wrap: wrap;">
      <div class="stat-box" style="flex: 1; min-width: 140px; padding: 16px; background-color: #ffffff; border-radius: 8px; border: 1px solid #e5e7eb;">
        <div style="font-size: 24px; font-weight: 700; color: #111827;">
          ${formatTimeSaved(timeSaved)}
        </div>
        <div style="font-size: 12px; color: #6b7280; margin-top: 4px;">
          Time Saved
        </div>
      </div>
      <div class="stat-box" style="flex: 1; min-width: 140px; padding: 16px; background-color: #ffffff; border-radius: 8px; border: 1px solid #e5e7eb;">
        <div style="font-size: 24px; font-weight: 700; color: #111827;">
          ${autoArchivedCount}
        </div>
        <div style="font-size: 12px; color: #6b7280; margin-top: 4px;">
          Auto-Archived
        </div>
      </div>
      <div class="stat-box" style="flex: 1; min-width: 140px; padding: 16px; background-color: #ffffff; border-radius: 8px; border: 1px solid #e5e7eb;">
        <div style="display: flex; flex-direction: column; gap: 8px;">
          ${renderTrustDots(trustLevel)}
          <div style="font-size: 14px; font-weight: 600; color: #374151;">
            ${getTrustLevelLabel(trustLevel)}
          </div>
        </div>
        <div style="font-size: 12px; color: #6b7280; margin-top: 4px;">
          Trust Level
        </div>
      </div>
    </div>
  `;
}

export function renderDailySummary(
  userEmails: EmailItem[],
  trustLevel: number,
  timeSaved: number,
  urgentCount: number,
  autoArchivedCount: number,
  userId: string
): string {
  const emailsWithUrls = userEmails.map(email => ({
    ...email,
    actionUrl: `${APP_URL}/api/email/action?token=${createActionToken(userId, email.id, 'view')}`
  }));
  
  return `
    ${getStyles()}
    <body style="margin: 0; padding: 0; background-color: #f3f4f6;">
      <div class="container" style="max-width: 600px; margin: 0 auto; padding: 24px;">
        <div style="background-color: #ffffff; border-radius: 12px; padding: 24px; margin-bottom: 16px;">
          <div style="text-align: center; margin-bottom: 24px;">
            <h1 style="margin: 0; font-size: 24px; font-weight: 700; color: #111827;">
              Daily Email Summary
            </h1>
            <p style="margin: 8px 0 0 0; font-size: 14px; color: #6b7280;">
              ${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
          </div>
          
          ${renderStats(timeSaved, autoArchivedCount, trustLevel)}
          
          <h2 style="margin: 24px 0 16px 0; font-size: 16px; font-weight: 600; color: #111827;">
            Urgent Emails (${urgentCount})
          </h2>
          
          ${renderUrgentEmails(emailsWithUrls)}
        </div>
        
        <div style="text-align: center; padding: 16px; color: #9ca3af; font-size: 12px;">
          <p style="margin: 0;">
            You received this because you enabled daily email summaries.
          </p>
          <p style="margin: 8px 0 0 0;">
            <a href="${APP_URL}/settings" style="color: #6b7280; text-decoration: underline;">Manage preferences</a>
          </p>
        </div>
      </div>
    </body>
    </html>
  `;
}

export function renderDailySummaryText(
  userEmails: EmailItem[],
  trustLevel: number,
  timeSaved: number,
  urgentCount: number,
  autoArchivedCount: number
): string {
  const lines: string[] = [
    `Daily Email Summary - ${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}`,
    '',
    `Time Saved: ${formatTimeSaved(timeSaved)}`,
    `Auto-Archived: ${autoArchivedCount}`,
    `Trust Level: ${getTrustLevelLabel(trustLevel)}`,
    '',
    `Urgent Emails (${urgentCount}):`,
  ];
  
  for (const email of userEmails) {
    lines.push(`  - From: ${email.from} <${email.fromEmail}>`);
    lines.push(`    Subject: ${email.subject}`);
    lines.push(`    Received: ${formatDate(email.receivedAt)}`);
    lines.push('');
  }
  
  lines.push('');
  lines.push('Manage preferences: ' + APP_URL + '/settings');
  
  return lines.join('\n');
}

export { type DailySummaryData, type EmailItem };