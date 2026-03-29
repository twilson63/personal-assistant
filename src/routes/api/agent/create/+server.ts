import { json } from '@sveltejs/kit';
import type { RequestHandler } from '@sveltejs/kit';
import { getAgentManager } from '$lib/agent/manager';

export const POST: RequestHandler = async ({ request, locals }) => {
  try {
    const { userId, organizationId, emailCollectionId } = await request.json();

    if (!userId || !organizationId) {
      return json(
        { error: 'Missing required fields: userId, organizationId' },
        { status: 400 }
      );
    }

    if (!process.env.SCOUT_API_KEY) {
      return json(
        { error: 'Scout API key not configured' },
        { status: 500 }
      );
    }

    const manager = getAgentManager();

    const result = await manager.createPersonalAgent({
      userId,
      organizationId,
      emailCollectionId: emailCollectionId || 'mock_email_collection_001',
    });

    return json({
      success: true,
      agent: {
        id: result.agent.id,
        name: result.agent.name,
        active_revision: result.agent.active_revision,
      },
    });
  } catch (error) {
    console.error('Failed to create agent:', error);
    return json(
      { error: error instanceof Error ? error.message : 'Failed to create agent' },
      { status: 500 }
    );
  }
};