export type EmailCategory = 'urgent' | 'newsletter' | 'promo' | 'needs_reply' | 'archive';

export interface EmailSummary {
  from: string;
  subject: string;
  category: EmailCategory;
  priority: number;
  snippet: string;
  actionRequired: boolean;
}

export interface DailyDigest {
  date: Date;
  totalEmails: number;
  byCategory: Record<EmailCategory, number>;
  urgentEmails: EmailSummary[];
  needsReply: EmailSummary[];
  newsletters: EmailSummary[];
  promos: EmailSummary[];
  archive: EmailSummary[];
  insights: DigestInsight[];
}

export interface DigestInsight {
  type: 'trend' | 'anomaly' | 'recommendation';
  message: string;
  confidence: number;
}

export interface EmailInput {
  id: string;
  subject: string;
  from: string;
  fromName?: string;
  to: string[];
  cc?: string[];
  body: string;
  date: Date;
  category?: EmailCategory;
  priority?: number;
}

export class EmailSummarizer {
  private readonly MAX_SNIPPET_LENGTH = 150;
  private readonly URGENT_THRESHOLD = 0.7;
  private readonly HIGH_PRIORITY_THRESHOLD = 0.6;

  generateDailyDigest(emails: EmailInput[]): DailyDigest {
    const categorized = this.groupByCategory(emails);
    const summaries = emails.map(e => this.summarizeEmail(e));

    return {
      date: new Date(),
      totalEmails: emails.length,
      byCategory: this.countByCategory(categorized),
      urgentEmails: summaries.filter(s => s.category === 'urgent'),
      needsReply: summaries.filter(s => s.category === 'needs_reply'),
      newsletters: summaries.filter(s => s.category === 'newsletter'),
      promos: summaries.filter(s => s.category === 'promo'),
      archive: summaries.filter(s => s.category === 'archive'),
      insights: this.generateInsights(emails, categorized),
    };
  }

  summarizeEmail(email: EmailInput): EmailSummary {
    const snippet = this.extractSnippet(email.body);
    const actionRequired = this.detectActionRequired(email);

    return {
      from: email.fromName || email.from,
      subject: email.subject,
      category: email.category || 'archive',
      priority: email.priority || 0.5,
      snippet,
      actionRequired,
    };
  }

  private extractSnippet(body: string): string {
    const cleaned = body
      .replace(/<[^>]*>/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    if (cleaned.length <= this.MAX_SNIPPET_LENGTH) {
      return cleaned;
    }

    const truncated = cleaned.substring(0, this.MAX_SNIPPET_LENGTH);
    const lastSpace = truncated.lastIndexOf(' ');
    
    return truncated.substring(0, lastSpace > 0 ? lastSpace : this.MAX_SNIPPET_LENGTH) + '...';
  }

  private detectActionRequired(email: EmailInput): boolean {
    const actionPatterns = [
      /\b(please|kindly)\s+(reply|respond|confirm|let me know)\b/i,
      /\b(action\s+required|needs\s+response)\b/i,
      /\?.*\?/,
      /\b(deadline|due\s+by|by\s+tomorrow)\b/i,
    ];

    const text = `${email.subject} ${email.body}`;
    return actionPatterns.some(pattern => pattern.test(text));
  }

  private groupByCategory(emails: EmailInput[]): Map<EmailCategory, EmailInput[]> {
    const groups = new Map<EmailCategory, EmailInput[]>();

    for (const email of emails) {
      const category = email.category || 'archive';
      if (!groups.has(category)) {
        groups.set(category, []);
      }
      groups.get(category)!.push(email);
    }

    return groups;
  }

  private countByCategory(groups: Map<EmailCategory, EmailInput[]>): Record<EmailCategory, number> {
    return {
      urgent: groups.get('urgent')?.length || 0,
      newsletter: groups.get('newsletter')?.length || 0,
      promo: groups.get('promo')?.length || 0,
      needs_reply: groups.get('needs_reply')?.length || 0,
      archive: groups.get('archive')?.length || 0,
    };
  }

  private generateInsights(
    emails: EmailInput[],
    groups: Map<EmailCategory, EmailInput[]>
  ): DigestInsight[] {
    const insights: DigestInsight[] = [];

    const urgentCount = groups.get('urgent')?.length || 0;
    if (urgentCount > 5) {
      insights.push({
        type: 'anomaly',
        message: `High volume of urgent emails (${urgentCount}) - consider reviewing priorities`,
        confidence: 0.8,
      });
    }

    const needsReplyCount = groups.get('needs_reply')?.length || 0;
    if (needsReplyCount > 10) {
      insights.push({
        type: 'recommendation',
        message: `${needsReplyCount} emails needing replies - schedule response time`,
        confidence: 0.7,
      });
    }

    const promoCount = groups.get('promo')?.length || 0;
    const promoRatio = promoCount / (emails.length || 1);
    if (promoRatio > 0.3) {
      insights.push({
        type: 'recommendation',
        message: `${Math.round(promoRatio * 100)}% promotional emails - consider unsubscribing from low-value lists`,
        confidence: 0.75,
      });
    }

    return insights;
  }

  formatDigestText(digest: DailyDigest): string {
    const lines: string[] = [
      `📧 Daily Email Digest - ${digest.date.toLocaleDateString()}`,
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
      `Total: ${digest.totalEmails} emails`,
      '',
    ];

    if (digest.urgentEmails.length > 0) {
      lines.push('🔴 URGENT:');
      for (const email of digest.urgentEmails) {
        lines.push(`  • ${email.subject} (from: ${email.from})`);
      }
      lines.push('');
    }

    if (digest.needsReply.length > 0) {
      lines.push('📤 NEEDS REPLY:');
      for (const email of digest.needsReply.slice(0, 5)) {
        lines.push(`  • ${email.subject} (from: ${email.from})`);
      }
      if (digest.needsReply.length > 5) {
        lines.push(`  ... and ${digest.needsReply.length - 5} more`);
      }
      lines.push('');
    }

    lines.push('📊 Summary:');
    lines.push(`  Urgent: ${digest.byCategory.urgent}`);
    lines.push(`  Newsletters: ${digest.byCategory.newsletter}`);
    lines.push(`  Promotions: ${digest.byCategory.promo}`);
    lines.push(`  Needs Reply: ${digest.byCategory.needs_reply}`);
    lines.push(`  Archive: ${digest.byCategory.archive}`);
    lines.push('');

    if (digest.insights.length > 0) {
      lines.push('💡 Insights:');
      for (const insight of digest.insights) {
        lines.push(`  • ${insight.message}`);
      }
    }

    return lines.join('\n');
  }

  formatDigestMarkdown(digest: DailyDigest): string {
    const sections: string[] = [
      `# 📧 Daily Email Digest`,
      `**Date:** ${digest.date.toLocaleDateString()}`,
      `**Total Emails:** ${digest.totalEmails}`,
      '',
    ];

    if (digest.urgentEmails.length > 0) {
      sections.push('## 🔴 Urgent Emails');
      sections.push('');
      for (const email of digest.urgentEmails) {
        sections.push(`- **${email.subject}**`);
        sections.push(`  - From: ${email.from}`);
        sections.push(`  - Priority: ${Math.round(email.priority * 100)}%`);
        sections.push('');
      }
    }

    if (digest.needsReply.length > 0) {
      sections.push('## 📤 Needs Reply');
      sections.push('');
      for (const email of digest.needsReply) {
        sections.push(`- **${email.subject}** (${email.from})`);
      }
      sections.push('');
    }

    sections.push('## 📊 Category Breakdown');
    sections.push('');
    sections.push('| Category | Count |');
    sections.push('|----------|-------|');
    sections.push(`| Urgent | ${digest.byCategory.urgent} |`);
    sections.push(`| Newsletter | ${digest.byCategory.newsletter} |`);
    sections.push(`| Promotion | ${digest.byCategory.promo} |`);
    sections.push(`| Needs Reply | ${digest.byCategory.needs_reply} |`);
    sections.push(`| Archive | ${digest.byCategory.archive} |`);
    sections.push('');

    if (digest.insights.length > 0) {
      sections.push('## 💡 Insights');
      sections.push('');
      for (const insight of digest.insights) {
        sections.push(`- ${insight.message}`);
      }
    }

    return sections.join('\n');
  }
}

export const emailSummarizer = new EmailSummarizer();