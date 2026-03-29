import type { TrustLevelName } from './levels.js';
import { getTrustLevelFromScore } from './levels.js';

export interface TrustScoreEvent {
  type: 'correct_prediction' | 'successful_action' | 'user_correction' | 'undo_action';
  timestamp: Date;
  metadata?: Record<string, unknown>;
}

export interface UserTrustProfile {
  userId: string;
  score: number;
  history: TrustScoreEvent[];
  lastUpdated: Date;
}

export const SCORE_CHANGES = {
  correct_prediction: 5,
  successful_action: 2,
  user_correction: -5,
  undo_action: -10
} as const;

export function calculateScoreFromHistory(history: TrustScoreEvent[]): number {
  return history.reduce((total, event) => {
    return total + SCORE_CHANGES[event.type];
  }, 0);
}

export function applyEventToScore(currentScore: number, event: TrustScoreEvent): number {
  const scoreChange = SCORE_CHANGES[event.type];
  return Math.max(0, currentScore + scoreChange);
}

export function createTrustEvent(
  type: TrustScoreEvent['type'],
  metadata?: Record<string, unknown>
): TrustScoreEvent {
  return {
    type,
    timestamp: new Date(),
    metadata
  };
}

export function calculateTrustLevel(score: number): { level: TrustLevelName; score: number } {
  const level = getTrustLevelFromScore(score);
  return {
    level: level.name,
    score
  };
}

export function getScoreToNextLevel(currentScore: number): number | null {
  const currentLevel = getTrustLevelFromScore(currentScore);
  const currentIndex = TRUST_LEVELS.findIndex(l => l.name === currentLevel.name);
  if (currentIndex >= TRUST_LEVELS.length - 1) return null;
  const nextLevel = TRUST_LEVELS[currentIndex + 1];
  return nextLevel.minScore - currentScore;
}

import { TRUST_LEVELS } from './levels.js';

export interface ScoreBreakdown {
  correctPredictions: number;
  successfulActions: number;
  userCorrections: number;
  undoActions: number;
  netScore: number;
}

export function getScoreBreakdown(history: TrustScoreEvent[]): ScoreBreakdown {
  const breakdown: ScoreBreakdown = {
    correctPredictions: 0,
    successfulActions: 0,
    userCorrections: 0,
    undoActions: 0,
    netScore: 0
  };

  for (const event of history) {
    switch (event.type) {
      case 'correct_prediction':
        breakdown.correctPredictions++;
        breakdown.netScore += SCORE_CHANGES.correct_prediction;
        break;
      case 'successful_action':
        breakdown.successfulActions++;
        breakdown.netScore += SCORE_CHANGES.successful_action;
        break;
      case 'user_correction':
        breakdown.userCorrections++;
        breakdown.netScore += SCORE_CHANGES.user_correction;
        break;
      case 'undo_action':
        breakdown.undoActions++;
        breakdown.netScore += SCORE_CHANGES.undo_action;
        break;
    }
  }

  return breakdown;
}