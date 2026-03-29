import { getTodayActions, ActionStats } from '../agent/memory/history.js';

export interface DailySummaryConfig {
  recipientEmail: string;
  senderEmail: string;
  includeMetrics: boolean;
  includeFailedActions: boolean;
  resendTime: string;
}

export interface DailySummary {
  date: Date;
  totalEmailsProcessed: number;
  successfulActions: number;
  failedActions: number;
  topCategories: Array<{ category: string; count: number }>;
  topSenders: Array<{ sender: string; count: number }>;
  failedActionDetails: Array<{
    emailSubject: string;
    actionType: string;
    error: string;
  }>;
  avgProcessingTime?: number;
}

const SUMMARY_CONFIG_KEY = 'daily_summary_config_v1';
const SUMMARY_HISTORY_KEY = 'daily_summary_history_v1';

export function getSummaryConfig(): DailySummaryConfig {
  if (typeof window === 'undefined') {
    return getDefaultConfig();
  }
  try {
    const stored = localStorage.getItem(SUMMARY_CONFIG_KEY);
    if (stored) {
      return { ...getDefaultConfig(), ...JSON.parse(stored) };
    }
  } catch (e) {
    console.error('Failed to load summary config:', e);
  }
  return getDefaultConfig();
}

function getDefaultConfig(): DailySummaryConfig {
  return {
    recipientEmail: '',
    senderEmail: 'assistant@localhost',
    includeMetrics: true,
    includeFailedActions: true,
    resendTime: '18:00'
  };
}

export function setSummaryConfig(config: Partial<DailySummaryConfig>): DailySummaryConfig {
  const current = getSummaryConfig();
  const updated = { ...current, ...config };
  if (typeof window !== 'undefined') {
    localStorage.setItem(SUMMARY_CONFIG_KEY, JSON.stringify(updated));
  }
  return updated;
}

function getActions() {
  return getTodayActions();
}

export function generateDailySummary(): DailySummary {
  const actions = getActions();
  const today = new Date();

  const summary: DailySummary = {
    date: today,
    totalEmailsProcessed: new Set(actions.map(a => a.emailId)).size,
    successfulActions: actions.filter(a => a.status === 'success').length,
    failedActions: actions.filter(a => a.status === 'failed').length,
    topCategories: [],
    topSenders: [],
    failedActionDetails: [],
    avgProcessingTime: undefined
  };

  const categoryCounts = new Map<string, number>();
  const senderCounts = new Map<string, number>();

  for (const action of actions) {
    if (action.category) {
      categoryCounts.set(action.category, (categoryCounts.get(action.category) || 0) + 1);
    }
    if (action.emailFrom) {
      senderCounts.set(action.emailFrom, (senderCounts.get(action.emailFrom) || 0) + 1);
    }
  }

  summary.topCategories = Array.from(categoryCounts.entries())
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  summary.topSenders = Array.from(senderCounts.entries())
    .map(([sender, count]) => ({ sender, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const failedActions = actions.filter(a => a.status === 'failed');
  summary.failedActionDetails = failedActions.map(a => ({
    emailSubject: a.emailSubject || 'Unknown',
    actionType: a.actionType,
    error: a.error || 'Unknown error'
  }));

  const durations = actions
    .filter(a => a.duration !== undefined)
    .map(a => a.duration!);

  if (durations.length > 0) {
    summary.avgProcessingTime = durations.reduce((sum, d) => sum + d, 0) / durations.length;
  }

  return summary;
}

export async function sendDailySummary(summary: DailySummary): Promise<{ success: boolean; error?: string }> {
  const config = getSummaryConfig();

  if (!config.recipientEmail) {
    return { success: false, error: 'No recipient email configured' };
  }

  const htmlContent = formatSummaryAsHtml(summary, config.includeMetrics, config.includeFailedActions);
  const textContent = formatSummaryAsText(summary, config.includeMetrics, config.includeFailedActions);

  try {
    const response = await fetch('/api/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to: config.recipientEmail,
        from: config.senderEmail,
        subject: `Daily Summary - ${summary.date.toLocaleDateString()}`,
        html: htmlContent,
        text: textContent
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return { success: false, error: errorData.error || 'Failed to send email' };
    }

    saveSummaryHistory(summary);
    return { success: true };
  } catch (e) {
    const error = e instanceof Error ? e.message : 'Unknown error';
    return { success: false, error };
  }
}

function formatSummaryAsHtml(
  summary: DailySummary,
  includeMetrics: boolean,
  includeFailedActions: boolean
): string {
  let html = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; }
    h1 { color: #333; border-bottom: 2px solid #4F46E5; padding-bottom: 10px; }
    h2 { color: #555; margin-top: 24px; }
    .stat { display: inline-block; margin-right: 20px; padding: 10px; background: #f5f5f5; border-radius: 8px; }
    .stat-value { font-size: 24px; font-weight: bold; color: #4F46E5; }
    .stat-label { font-size: 12px; color: #666; }
    .list-item { padding: 8px 0; border-bottom: 1px solid #eee; }
    .error { background: #fef2f2; padding: 10px; border-radius: 8px; margin: 8px 0; }
    .error-subject { font-weight: bold; }
    .error-message { color: #991b1b; font-size: 14px; }
  </style>
</head>
<body>
  <h1>Daily Email Summary</h1>
  <p><strong>Date:</strong> ${summary.date.toLocaleDateString()}</p>

  <div class="stats">
    <div class="stat">
      <div class="stat-value">${summary.totalEmailsProcessed}</div>
      <div class="stat-label">Emails Processed</div>
    </div>
    <div class="stat">
      <div class="stat-value">${summary.successfulActions}</div>
      <div class="stat-label">Successful Actions</div>
    </div>
    <div class="stat">
      <div class="stat-value">${summary.failedActions}</div>
      <div class="stat-label">Failed Actions</div>
    </div>
  </div>
`;

  if (includeMetrics) {
    html += `
  <h2>Top Categories</h2>
  <div class="categories">
    ${summary.topCategories.map(c => `
      <div class="list-item">${c.category}: ${c.count}</div>
    `).join('')}
  </div>

  <h2>Top Senders</h2>
  <div class="senders">
    ${summary.topSenders.map(s => `
      <div class="list-item">${s.sender}: ${s.count}</div>
    `).join('')}
  </div>
`;
  }

  if (includeFailedActions && summary.failedActionDetails.length > 0) {
    html += `
  <h2>Failed Actions</h2>
  <div class="failed-actions">
    ${summary.failedActionDetails.map(f => `
      <div class="error">
        <div class="error-subject">📧 ${f.emailSubject}</div>
        <div class="error-message">Action: ${f.actionType} - Error: ${f.error}</div>
      </div>
    `).join('')}
  </div>
`;
  }

  html += `</body></html>`;
  return html;
}

function formatSummaryAsText(
  summary: DailySummary,
  includeMetrics: boolean,
  includeFailedActions: boolean
): string {
  let text = `Daily Email Summary\n`;
  text += `Date: ${summary.date.toLocaleDateString()}\n\n`;
  text += `Emails Processed: ${summary.totalEmailsProcessed}\n`;
  text += `Successful Actions: ${summary.successfulActions}\n`;
  text += `Failed Actions: ${summary.failedActions}\n\n`;

  if (includeMetrics) {
    text += `Top Categories:\n`;
    for (const c of summary.topCategories) {
      text += `  - ${c.category}: ${c.count}\n`;
    }
    text += `\nTop Senders:\n`;
    for (const s of summary.topSenders) {
      text += `  - ${s.sender}: ${s.count}\n`;
    }
  }

  if (includeFailedActions && summary.failedActionDetails.length > 0) {
    text += `\nFailed Actions:\n`;
    for (const f of summary.failedActionDetails) {
      text += `  - ${f.emailSubject}: ${f.actionType} - ${f.error}\n`;
    }
  }

  return text;
}

interface SummaryHistoryEntry {
  date: string;
  summary: DailySummary;
  sentAt: Date;
}

function saveSummaryHistory(summary: DailySummary): void {
  if (typeof window === 'undefined') return;
  try {
    const stored = localStorage.getItem(SUMMARY_HISTORY_KEY);
    const history: SummaryHistoryEntry[] = stored ? JSON.parse(stored) : [];

    history.push({
      date: summary.date.toISOString().split('T')[0],
      summary,
      sentAt: new Date()
    });

    const trimmed = history.slice(-30);
    localStorage.setItem(SUMMARY_HISTORY_KEY, JSON.stringify(trimmed));
  } catch (e) {
    console.error('Failed to save summary history:', e);
  }
}

export function getSummaryHistory(days?: number): SummaryHistoryEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem(SUMMARY_HISTORY_KEY);
    const history: SummaryHistoryEntry[] = stored ? JSON.parse(stored) : [];
    return days ? history.slice(-days) : history;
  } catch (e) {
    console.error('Failed to load summary history:', e);
    return [];
  }
}

export function scheduleDailySummary(resendTime?: string): void {
  const config = getSummaryConfig();
  const time = resendTime || config.resendTime || '18:00';
  setSummaryConfig({ resendTime: time });
}