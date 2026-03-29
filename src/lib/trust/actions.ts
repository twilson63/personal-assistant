import type { ActionType } from './levels.js';
import { isActionAllowed, getTrustLevelFromScore } from './levels.js';
import { createTrustEvent, applyEventToScore, type TrustScoreEvent } from './calculator.js';

export interface ActionResult {
  success: boolean;
  actionType: ActionType;
  error?: string;
  data?: unknown;
}

export interface AutonomousAction {
  type: ActionType;
  payload: unknown;
  requiresConfirmation: boolean;
}

export interface ActionExecutorConfig {
  userId: string;
  currentScore: number;
  onScoreUpdate?: (newScore: number, event: TrustScoreEvent) => Promise<void>;
}

export class ActionExecutor {
  private userId: string;
  private currentScore: number;
  private onScoreUpdate?: (newScore: number, event: TrustScoreEvent) => Promise<void>;

  constructor(config: ActionExecutorConfig) {
    this.userId = config.userId;
    this.currentScore = config.currentScore;
    this.onScoreUpdate = config.onScoreUpdate;
  }

  canExecute(actionType: ActionType): boolean {
    if (this.isAlwaysForbidden(actionType)) {
      return false;
    }
    return isActionAllowed(actionType, this.currentScore);
  }

  private isAlwaysForbidden(actionType: ActionType): boolean {
    const forbidden: ActionType[] = ['auto_delete', 'auto_reply_to_humans'] as ActionType[];
    return forbidden.includes(actionType);
  }

  getTrustLevel() {
    return getTrustLevelFromScore(this.currentScore);
  }

  async execute(action: AutonomousAction): Promise<ActionResult> {
    if (!this.canExecute(action.type)) {
      return {
        success: false,
        actionType: action.type,
        error: `Action '${action.type}' not allowed at current trust level (${this.getTrustLevel().displayName})`
      };
    }

    if (this.isAlwaysForbidden(action.type)) {
      return {
        success: false,
        actionType: action.type,
        error: `Action '${action.type}' is permanently forbidden`
      };
    }

    try {
      const result = await this.performAction(action);
      
      if (result.success) {
        const event = createTrustEvent('successful_action', {
          actionType: action.type,
          payload: action.payload
        });
        this.currentScore = applyEventToScore(this.currentScore, event);
        await this.onScoreUpdate?.(this.currentScore, event);
      }

      return result;
    } catch (error) {
      return {
        success: false,
        actionType: action.type,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  private async performAction(action: AutonomousAction): Promise<ActionResult> {
    switch (action.type) {
      case 'archive_newsletters':
        return this.archiveNewsletters(action.payload);
      case 'mark_read_promos':
        return this.markReadPromos(action.payload);
      case 'schedule_meetings':
        return this.scheduleMeetings(action.payload);
      case 'suggest_replies':
        return this.suggestReplies(action.payload);
      case 'suggest':
        return this.makeSuggestion(action.payload);
      case 'full_autonomy':
        return this.executeFullAutonomy(action.payload);
      default:
        return {
          success: false,
          actionType: action.type,
          error: `Unknown action type: ${action.type}`
        };
    }
  }

  private async archiveNewsletters(payload: unknown): Promise<ActionResult> {
    return {
      success: true,
      actionType: 'archive_newsletters',
      data: payload
    };
  }

  private async markReadPromos(payload: unknown): Promise<ActionResult> {
    return {
      success: true,
      actionType: 'mark_read_promos',
      data: payload
    };
  }

  private async scheduleMeetings(payload: unknown): Promise<ActionResult> {
    return {
      success: true,
      actionType: 'schedule_meetings',
      data: payload
    };
  }

  private async suggestReplies(payload: unknown): Promise<ActionResult> {
    return {
      success: true,
      actionType: 'suggest_replies',
      data: payload
    };
  }

  private async makeSuggestion(payload: unknown): Promise<ActionResult> {
    return {
      success: true,
      actionType: 'suggest',
      data: payload
    };
  }

  private async executeFullAutonomy(payload: unknown): Promise<ActionResult> {
    return {
      success: true,
      actionType: 'full_autonomy',
      data: payload
    };
  }

  recordCorrectPrediction(metadata?: Record<string, unknown>): number {
    const event = createTrustEvent('correct_prediction', metadata);
    this.currentScore = applyEventToScore(this.currentScore, event);
    return this.currentScore;
  }

  recordUserCorrection(metadata?: Record<string, unknown>): number {
    const event = createTrustEvent('user_correction', metadata);
    this.currentScore = applyEventToScore(this.currentScore, event);
    return this.currentScore;
  }

  recordUndo(metadata?: Record<string, unknown>): number {
    const event = createTrustEvent('undo_action', metadata);
    this.currentScore = applyEventToScore(this.currentScore, event);
    return this.currentScore;
  }

  getScore(): number {
    return this.currentScore;
  }
}

export function createActionExecutor(config: ActionExecutorConfig): ActionExecutor {
  return new ActionExecutor(config);
}

export function checkActionPermission(actionType: ActionType, score: number): { allowed: boolean; reason: string } {
  if (isActionAllowed(actionType, score)) {
    return { allowed: true, reason: 'Action permitted at current trust level' };
  }

  const level = getTrustLevelFromScore(score);
  const minScore = getMinimumScoreForAction(actionType);

  if (minScore === Infinity) {
    return { allowed: false, reason: `Action '${actionType}' is not allowed at any trust level` };
  }

  return {
    allowed: false,
    reason: `Action '${actionType}' requires trust score of at least ${minScore}. Current score: ${score} (${level.displayName})`
  };
}

import { getMinimumScoreForAction } from './levels.js';