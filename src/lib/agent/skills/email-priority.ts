export type Priority = 'critical' | 'high' | 'medium' | 'low';

export interface PriorityScore {
  score: number;
  priority: Priority;
  signals: PrioritySignal[];
  confidence: number;
}

export interface PrioritySignal {
  type: SignalType;
  weight: number;
  rawValue: string | number | boolean;
  normalizedValue: number;
  source: string;
}

export interface SenderInfo {
  email: string;
  name?: string;
  interactionCount: number;
  lastInteraction?: Date;
  avgResponseTime?: number;
  isVip: boolean;
  isBlocked: boolean;
}

export interface EmailData {
  id: string;
  subject: string;
  from: string;
  to: string[];
  cc?: string[];
  body: string;
  date: Date;
  threadId?: string;
  threadLength?: number;
  headers: EmailHeaders;
}

export interface EmailHeaders {
  'list-unsubscribe'?: string;
  'reply-to'?: string;
  'x-priority'?: string;
  precedence?: string;
}

export type SignalType =
  | 'vip_sender'
  | 'blocked_sender'
  | 'previous_interaction'
  | 'question_detected'
  | 'thread_length'
  | 'email_age'
  | 'direct_recipient'
  | 'cc_included'
  | 'deadline_mention'
  | 'newsletter_pattern'
  | 'promo_pattern'
  | 'urgency_keyword'
  | 'attachment_present';

export class EmailPriorityScorer {
  private readonly CRITICAL_THRESHOLD = 0.85;
  private readonly HIGH_THRESHOLD = 0.65;
  private readonly MEDIUM_THRESHOLD = 0.4;

  private vipSenders: Map<string, SenderInfo> = new Map();
  private blockedSenders: Set<string> = new Set();
  private interactionHistory: Map<string, number> = new Map();

  updateVipSender(email: string, info: Partial<SenderInfo>): void {
    const existing = this.vipSenders.get(email) || {
      email,
      interactionCount: 0,
      isVip: false,
      isBlocked: false,
    };

    this.vipSenders.set(email, { ...existing, ...info });
  }

  updateInteraction(sender: string): void {
    const count = this.interactionHistory.get(sender) || 0;
    this.interactionHistory.set(sender, count + 1);
  }

  addBlockedSender(email: string): void {
    this.blockedSenders.add(email);
    this.vipSenders.delete(email);
  }

  calculatePriority(email: EmailData): PriorityScore {
    const signals: PrioritySignal[] = [];
    let totalScore = 0;
    let maxPossibleScore = 0;

    totalScore += this.checkVipSender(email, signals);
    maxPossibleScore += 1;

    totalScore += this.checkBlockedSender(email, signals);
    maxPossibleScore += 1;

    totalScore += this.checkPreviousInteraction(email, signals);
    maxPossibleScore += 0.8;

    totalScore += this.checkQuestionDetected(email, signals);
    maxPossibleScore += 0.7;

    totalScore += this.checkThreadLength(email, signals);
    maxPossibleScore += 0.5;

    totalScore += this.checkEmailAge(email, signals);
    maxPossibleScore += 0.5;

    totalScore += this.checkDirectRecipient(email, signals);
    maxPossibleScore += 0.6;

    totalScore += this.checkDeadlineMention(email, signals);
    maxPossibleScore += 0.8;

    totalScore += this.checkNewsletterPattern(email, signals);
    maxPossibleScore += 0.6;

    totalScore += this.checkPromoPattern(email, signals);
    maxPossibleScore += 0.6;

    totalScore += this.checkUrgencyKeyword(email, signals);
    maxPossibleScore += 0.9;

    const normalizedScore = totalScore / maxPossibleScore;
    const priority = this.scoreToPriority(normalizedScore);
    const confidence = Math.min(signals.filter(s => s.weight > 0).length / 6, 1);

    return {
      score: Math.round(normalizedScore * 100) / 100,
      priority,
      signals,
      confidence: Math.round(confidence * 100) / 100,
    };
  }

  private checkVipSender(email: EmailData, signals: PrioritySignal[]): number {
    const sender = email.from.toLowerCase();
    const senderInfo = this.vipSenders.get(sender);

    if (senderInfo?.isVip) {
      signals.push({
        type: 'vip_sender',
        weight: 1,
        rawValue: sender,
        normalizedValue: 1,
        source: 'contacts',
      });
      return 1;
    }

    signals.push({
      type: 'vip_sender',
      weight: 0,
      rawValue: sender,
      normalizedValue: 0,
      source: 'contacts',
    });
    return 0;
  }

  private checkBlockedSender(email: EmailData, signals: PrioritySignal[]): number {
    const sender = email.from.toLowerCase();
    const isBlocked = this.blockedSenders.has(sender) || 
      this.vipSenders.get(sender)?.isBlocked;

    if (isBlocked) {
      signals.push({
        type: 'blocked_sender',
        weight: -1,
        rawValue: sender,
        normalizedValue: -1,
        source: 'blocked_list',
      });
      return -1;
    }

    return 0;
  }

  private checkPreviousInteraction(email: EmailData, signals: PrioritySignal[]): number {
    const interactionCount = this.interactionHistory.get(email.from) || 0;
    const normalizedValue = Math.min(interactionCount / 10, 1);

    signals.push({
      type: 'previous_interaction',
      weight: normalizedValue * 0.8,
      rawValue: interactionCount,
      normalizedValue,
      source: 'history',
    });

    return normalizedValue * 0.8;
  }

  private checkQuestionDetected(email: EmailData, signals: PrioritySignal[]): number {
    const questionPattern = /\?.+/g;
    const questions = `${email.subject} ${email.body}`.match(questionPattern) || [];
    const hasDirectQuestion = /\b(what|how|why|when|where|who|can you|could you|would you)\b/i
      .test(email.body);

    const value = Math.min(questions.length * 0.2 + (hasDirectQuestion ? 0.3 : 0), 0.7);

    signals.push({
      type: 'question_detected',
      weight: value,
      rawValue: questions.length,
      normalizedValue: value,
      source: 'content',
    });

    return value;
  }

  private checkThreadLength(email: EmailData, signals: PrioritySignal[]): number {
    const length = email.threadLength || 1;
    
    if (length === 1) {
      return 0;
    }

    const value = Math.min(length * 0.1, 0.5);

    signals.push({
      type: 'thread_length',
      weight: value,
      rawValue: length,
      normalizedValue: value,
      source: 'thread',
    });

    return value;
  }

  private checkEmailAge(email: EmailData, signals: PrioritySignal[]): number {
    const ageMs = Date.now() - email.date.getTime();
    const ageHours = ageMs / (1000 * 60 * 60);

    let value = 0;
    if (ageHours < 1) {
      value = 0.5;
    } else if (ageHours < 24) {
      value = 0.3;
    } else if (ageHours < 72) {
      value = 0.1;
    }

    signals.push({
      type: 'email_age',
      weight: value,
      rawValue: Math.round(ageHours),
      normalizedValue: value,
      source: 'date',
    });

    return value;
  }

  private checkDirectRecipient(email: EmailData, signals: PrioritySignal[]): number {
    const isDirect = email.to.length === 1 && (!email.cc || email.cc.length === 0);

    if (isDirect) {
      signals.push({
        type: 'direct_recipient',
        weight: 0.6,
        rawValue: email.to[0],
        normalizedValue: 1,
        source: 'recipients',
      });
      return 0.6;
    }

    return 0;
  }

  private checkDeadlineMention(email: EmailData, signals: PrioritySignal[]): number {
    const deadlinePattern = /\b(deadline|due\s+(by|date)|asap|urgent|today|tomorrow)\b/i;
    const hasDeadline = deadlinePattern.test(email.subject) || deadlinePattern.test(email.body);

    if (hasDeadline) {
      signals.push({
        type: 'deadline_mention',
        weight: 0.8,
        rawValue: true,
        normalizedValue: 1,
        source: 'content',
      });
      return 0.8;
    }

    return 0;
  }

  private checkNewsletterPattern(email: EmailData, signals: PrioritySignal[]): number {
    const hasUnsubscribe = !!email.headers['list-unsubscribe'];
    const hasPrecedence = email.headers.precedence === 'bulk';

    if (hasUnsubscribe || hasPrecedence) {
      signals.push({
        type: 'newsletter_pattern',
        weight: -0.6,
        rawValue: hasUnsubscribe ? 'list-unsubscribe' : 'bulk',
        normalizedValue: -1,
        source: 'headers',
      });
      return -0.6;
    }

    return 0;
  }

  private checkPromoPattern(email: EmailData, signals: PrioritySignal[]): number {
    const promoPattern = /\b(sale|discount|offer|coupon|limited\s+time|act\s+now)\b/i;
    const isPromo = promoPattern.test(email.subject) || promoPattern.test(email.body);

    if (isPromo) {
      signals.push({
        type: 'promo_pattern',
        weight: -0.6,
        rawValue: true,
        normalizedValue: -1,
        source: 'content',
      });
      return -0.6;
    }

    return 0;
  }

  private checkUrgencyKeyword(email: EmailData, signals: PrioritySignal[]): number {
    const urgencyPattern = /\b(urgent|critical|emergency|important|immediately|asap)\b/i;
    const hasUrgency = urgencyPattern.test(email.subject) || urgencyPattern.test(email.body);

    if (hasUrgency) {
      signals.push({
        type: 'urgency_keyword',
        weight: 0.9,
        rawValue: true,
        normalizedValue: 1,
        source: 'content',
      });
      return 0.9;
    }

    return 0;
  }

  private scoreToPriority(score: number): Priority {
    if (score >= this.CRITICAL_THRESHOLD) return 'critical';
    if (score >= this.HIGH_THRESHOLD) return 'high';
    if (score >= this.MEDIUM_THRESHOLD) return 'medium';
    return 'low';
  }
}

export const emailPriorityScorer = new EmailPriorityScorer();