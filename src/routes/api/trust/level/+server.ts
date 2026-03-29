import { json, type RequestHandler } from '@sveltejs/kit';
import { getTrustLevelFromScore, type TrustLevelName } from '$lib/trust/levels.js';
import { getScoreBreakdown, type UserTrustProfile } from '$lib/trust/calculator.js';

export const GET: RequestHandler = async ({ url, locals }) => {
  const userId = url.searchParams.get('userId') || locals.user?.id;
  
  if (!userId) {
    return json({ error: 'User ID required' }, { status: 400 });
  }

  const mockProfile: UserTrustProfile = {
    userId,
    score: 0,
    history: [],
    lastUpdated: new Date()
  };

  const score = mockProfile.score;
  const level = getTrustLevelFromScore(score);
  const breakdown = getScoreBreakdown(mockProfile.history);

  const response = {
    userId,
    score,
    level: {
      name: level.name as TrustLevelName,
      displayName: level.displayName,
      description: level.description,
      minScore: level.minScore,
      maxScore: level.maxScore === Infinity ? 'unlimited' : level.maxScore
    },
    allowedActions: level.allowedActions,
    breakdown,
    lastUpdated: mockProfile.lastUpdated.toISOString()
  };

  return json(response);
};