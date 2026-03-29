export type EmailCategory = 'urgent' | 'newsletter' | 'promo' | 'needs_reply' | 'archive';

export interface CategorizationResult {
  category: EmailCategory;
  confidence: number;
  signals: CategorizationSignal[];
  timestamp: Date;
}

export interface CategorizationSignal {
  type: string;
  weight: number;
  value: string | number | boolean;
  source: string;
}

export interface EmailInput {
  id: string;
  subject: string;
  from: string;
  to: string[];
  cc?: string[];
  body: string;
  headers: EmailHeaders;
  date: Date;
  threadId?: string;
  threadLength?: number;
  attachments?: AttachmentInfo[];
}

export interface EmailHeaders {
  'list-unsubscribe'?: string;
  'reply-to'?: string;
  'x-priority'?: string;
  precedence?: string;
  'x-mailer'?: string;
}

export interface AttachmentInfo {
  filename: string;
  mimeType: string;
  size: number;
}

export interface CategoryWeights {
  urgent: number;
  newsletter: number;
  promo: number;
  needs_reply: number;
  archive: number;
}

export class EmailCategorizer {
  private categoryPatterns: Map<EmailCategory, RegExp[]>;
  private newsletterIndicators: RegExp[];
  private promoIndicators: RegExp[];
  
  constructor() {
    this.categoryPatterns = this.initializeCategoryPatterns();
    this.newsletterIndicators = this.initializeNewsletterIndicators();
    this.promoIndicators = this.initializePromoIndicators();
  }

  private initializeCategoryPatterns(): Map<EmailCategory, RegExp[]> {
    return new Map([
      ['urgent', [
        /\b(urgent|critical|emergency|asap|immediately|important)\b/i,
        /\b(deadline|overdue|action required)\b/i,
        /\b(fire|outage|down|failure)\b/i,
      ]],
      ['newsletter', [
        /\b(newsletter|digest|update|weekly|monthly)\b/i,
        /\b(unsubscribe|opt.?out)\b/i,
      ]],
      ['promo', [
        /\b(sale|discount|off|save|deal|offer)\b/i,
        /\b(limited.?time|expires|hurry|last.?chance)\b/i,
        /\b(coupon|promo|code|voucher)\b/i,
      ]],
      ['needs_reply', [
        /\?.+/,
        /\b(please|can you|could you|would you)\b.*\?/i,
        /\b(let me know|reply|respond)\b/i,
        /\b(what do you think|thoughts\?)\b/i,
      ]],
    ]);
  }

  private initializeNewsletterIndicators(): RegExp[] {
    return [
      /list-unsubscribe/i,
      /precedence:\s*(bulk|list|junk)/i,
      /x-mailer:\s*(mailchimp|sendgrid|convertkit|campaign)/i,
      /\[newsletter\]/i,
      /\[\d+\]/,
    ];
  }

  private initializePromoIndicators(): RegExp[] {
    return [
      /\$\d+/,
      /\d+%\s*off/i,
      /free\s+shipping/i,
      /buy\s+(now|today)/i,
      /act\s+now/i,
    ];
  }

  categorize(email: EmailInput, weights?: CategoryWeights): CategorizationResult {
    const signals: CategorizationSignal[] = [];
    const scores: Map<EmailCategory, number> = new Map([
      ['urgent', 0],
      ['newsletter', 0],
      ['promo', 0],
      ['needs_reply', 0],
      ['archive', 0],
    ]);

    this.checkNewsletterSignals(email, signals, scores);
    this.checkPromoSignals(email, signals, scores);
    this.checkUrgentSignals(email, signals, scores);
    this.checkNeedsReplySignals(email, signals, scores);
    this.checkArchiveSignals(email, signals, scores);

    if (weights) {
      scores.forEach((score, category) => {
        scores.set(category, score * weights[category]);
      });
    }

    let bestCategory: EmailCategory = 'archive';
    let bestScore = 0;
    
    scores.forEach((score, category) => {
      if (score > bestScore) {
        bestScore = score;
        bestCategory = category;
      }
    });

    const totalScore = Array.from(scores.values()).reduce((a, b) => a + b, 0) || 1;
    const confidence = Math.min(bestScore / totalScore, 1);

    return {
      category: bestCategory,
      confidence: Math.round(confidence * 100) / 100,
      signals,
      timestamp: new Date(),
    };
  }

  private checkNewsletterSignals(
    email: EmailInput,
    signals: CategorizationSignal[],
    scores: Map<EmailCategory, number>
  ): void {
    if (email.headers['list-unsubscribe']) {
      signals.push({
        type: 'newsletter_header',
        weight: 0.8,
        value: true,
        source: 'headers',
      });
      scores.set('newsletter', scores.get('newsletter')! + 0.8);
    }

    const subjectMatch = this.newsletterIndicators.some(pattern => 
      pattern.test(email.subject)
    );
    
    if (subjectMatch) {
      signals.push({
        type: 'newsletter_subject_pattern',
        weight: 0.6,
        value: true,
        source: 'subject',
      });
      scores.set('newsletter', scores.get('newsletter')! + 0.6);
    }

    if (email.threadLength && email.threadLength > 5) {
      signals.push({
        type: 'long_thread',
        weight: 0.3,
        value: email.threadLength,
        source: 'thread',
      });
      scores.set('newsletter', scores.get('newsletter')! + 0.3);
    }
  }

  private checkPromoSignals(
    email: EmailInput,
    signals: CategorizationSignal[],
    scores: Map<EmailCategory, number>
  ): void {
    const promoMatches = this.promoIndicators.filter(pattern =>
      pattern.test(email.subject) || pattern.test(email.body)
    );

    if (promoMatches.length > 0) {
      signals.push({
        type: 'promo_pattern',
        weight: 0.7,
        value: promoMatches.length,
        source: 'content',
      });
      scores.set('promo', scores.get('promo')! + 0.7 * promoMatches.length);
    }

    if (email.headers.precedence === 'bulk') {
      signals.push({
        type: 'bulk_precedence',
        weight: 0.6,
        value: true,
        source: 'headers',
      });
      scores.set('promo', scores.get('promo')! + 0.6);
    }
  }

  private checkUrgentSignals(
    email: EmailInput,
    signals: CategorizationSignal[],
    scores: Map<EmailCategory, number>
  ): void {
    const urgentPatterns = this.categoryPatterns.get('urgent')!;
    
    for (const pattern of urgentPatterns) {
      if (pattern.test(email.subject)) {
        signals.push({
          type: 'urgent_subject_keyword',
          weight: 0.7,
          value: pattern.source,
          source: 'subject',
        });
        scores.set('urgent', scores.get('urgent')! + 0.7);
        break;
      }
    }

    if (email.headers['x-priority'] === '1' || email.headers['x-priority'] === 'high') {
      signals.push({
        type: 'high_priority_header',
        weight: 0.8,
        value: true,
        source: 'headers',
      });
      scores.set('urgent', scores.get('urgent')! + 0.8);
    }

    const emailAge = Date.now() - email.date.getTime();
    const hoursOld = emailAge / (1000 * 60 * 60);
    
    if (hoursOld < 1) {
      signals.push({
        type: 'recent_email',
        weight: 0.4,
        value: Math.round(hoursOld * 100) / 100,
        source: 'date',
      });
      scores.set('urgent', scores.get('urgent')! + 0.4);
    }
  }

  private checkNeedsReplySignals(
    email: EmailInput,
    signals: CategorizationSignal[],
    scores: Map<EmailCategory, number>
  ): void {
    const replyPatterns = this.categoryPatterns.get('needs_reply')!;
    let matchCount = 0;

    for (const pattern of replyPatterns) {
      if (pattern.test(email.subject) || pattern.test(email.body)) {
        matchCount++;
        signals.push({
          type: 'question_pattern',
          weight: 0.5,
          value: pattern.source,
          source: 'content',
        });
      }
    }

    if (matchCount > 0) {
      scores.set('needs_reply', scores.get('needs_reply')! + 0.5 * matchCount);
    }

    if (email.to.length === 1 && (!email.cc || email.cc.length === 0)) {
      signals.push({
        type: 'direct_email',
        weight: 0.3,
        value: email.to[0],
        source: 'recipients',
      });
      scores.set('needs_reply', scores.get('needs_reply')! + 0.3);
    }
  }

  private checkArchiveSignals(
    email: EmailInput,
    signals: CategorizationSignal[],
    scores: Map<EmailCategory, number>
  ): void {
    const otherScores = Array.from(scores.values())
      .filter((_, category) => category !== 4)
      .reduce((a, b) => a + b, 0);

    if (otherScores < 0.3) {
      signals.push({
        type: 'low_engagement',
        weight: 0.5,
        value: otherScores,
        source: 'analysis',
      });
      scores.set('archive', scores.get('archive')! + 0.5);
    }
  }
}

export const emailCategorizer = new EmailCategorizer();