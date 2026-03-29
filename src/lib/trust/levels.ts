export type TrustLevelName = 'zero' | 'low' | 'medium' | 'high' | 'full';

export interface TrustLevel {
  name: TrustLevelName;
  minScore: number;
  maxScore: number;
  displayName: string;
  description: string;
  allowedActions: ActionType[];
}

export type ActionType =
  | 'suggest'
  | 'archive_newsletters'
  | 'mark_read_promos'
  | 'schedule_meetings'
  | 'suggest_replies'
  | 'full_autonomy';

export const TRUST_LEVELS: TrustLevel[] = [
  {
    name: 'zero',
    minScore: 0,
    maxScore: 19,
    displayName: 'Zero',
    description: 'Suggestions only, no autonomous actions',
    allowedActions: ['suggest']
  },
  {
    name: 'low',
    minScore: 20,
    maxScore: 49,
    displayName: 'Low',
    description: 'Can archive newsletters',
    allowedActions: ['suggest', 'archive_newsletters']
  },
  {
    name: 'medium',
    minScore: 50,
    maxScore: 99,
    displayName: 'Medium',
    description: 'Can archive newsletters and mark promos as read',
    allowedActions: ['suggest', 'archive_newsletters', 'mark_read_promos']
  },
  {
    name: 'high',
    minScore: 100,
    maxScore: 199,
    displayName: 'High',
    description: 'Can schedule meetings and suggest replies',
    allowedActions: ['suggest', 'archive_newsletters', 'mark_read_promos', 'schedule_meetings', 'suggest_replies']
  },
  {
    name: 'full',
    minScore: 200,
    maxScore: Infinity,
    displayName: 'Full',
    description: 'Full autonomy except never auto-delete or auto-reply to humans',
    allowedActions: ['suggest', 'archive_newsletters', 'mark_read_promos', 'schedule_meetings', 'suggest_replies', 'full_autonomy']
  }
];

export function getTrustLevelFromScore(score: number): TrustLevel {
  for (const level of TRUST_LEVELS) {
    if (score >= level.minScore && score <= level.maxScore) {
      return level;
    }
  }
  return TRUST_LEVELS[0];
}

export function isActionAllowed(action: ActionType, score: number): boolean {
  const level = getTrustLevelFromScore(score);
  return level.allowedActions.includes(action);
}

export function isActionAllowedAtLevel(action: ActionType, levelName: TrustLevelName): boolean {
  const level = TRUST_LEVELS.find(l => l.name === levelName);
  if (!level) return false;
  return level.allowedActions.includes(action);
}

export function getMinimumScoreForAction(action: ActionType): number {
  for (const level of TRUST_LEVELS) {
    if (level.allowedActions.includes(action)) {
      return level.minScore;
    }
  }
  return Infinity;
}

export const FORBIDDEN_ACTIONS: ActionType[] = [];

export const ALWAYS_FORBIDDEN_ACTIONS = ['auto_delete', 'auto_reply_to_humans'] as const;