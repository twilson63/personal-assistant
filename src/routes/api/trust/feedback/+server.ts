import { json, type RequestHandler } from '@sveltejs/kit';
import { createTrustEvent, applyEventToScore, type TrustScoreEvent } from '$lib/trust/calculator.js';
import { getTrustLevelFromScore } from '$lib/trust/levels.js';

export interface FeedbackRequest {
  userId: string;
  eventType: TrustScoreEvent['type'];
  metadata?: Record<string, unknown>;
}

export interface FeedbackResponse {
  success: boolean;
  previousScore: number;
  newScore: number;
  level: {
    name: string;
    displayName: string;
  };
  event: TrustScoreEvent;
}

export const POST: RequestHandler = async ({ request, locals }) => {
  try {
    const body: FeedbackRequest = await request.json();
    
    const userId = body.userId || locals.user?.id;
    
    if (!userId) {
      return json({ error: 'User ID required' }, { status: 400 });
    }

    const validEventTypes: TrustScoreEvent['type'][] = [
      'correct_prediction',
      'successful_action',
      'user_correction',
      'undo_action'
    ];

    if (!body.eventType || !validEventTypes.includes(body.eventType)) {
      return json({ 
        error: `Invalid event type. Must be one of: ${validEventTypes.join(', ')}` 
      }, { status: 400 });
    }

    const event = createTrustEvent(body.eventType, body.metadata);

    const previousScore = 0;
    const newScore = applyEventToScore(previousScore, event);
    const level = getTrustLevelFromScore(newScore);

    const response: FeedbackResponse = {
      success: true,
      previousScore,
      newScore,
      level: {
        name: level.name,
        displayName: level.displayName
      },
      event
    };

    return json(response);
  } catch (error) {
    return json({ 
      error: 'Failed to process feedback',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
};