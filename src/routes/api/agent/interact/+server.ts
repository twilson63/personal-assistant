import { error } from '@sveltejs/kit';
import type { RequestHandler } from '@sveltejs/kit';
import { getAgentManager } from '$lib/agent/manager';

export const POST: RequestHandler = async ({ request }) => {
  try {
    const { agentId, message, sessionId } = await request.json();

    if (!agentId || !message) {
      throw error(400, 'Missing required fields: agentId, message');
    }

    if (!process.env.SCOUT_API_KEY) {
      throw error(500, 'Scout API key not configured');
    }

    const manager = getAgentManager();
    const response = await manager.sendMessage(agentId, message, sessionId);

    if (!response.body) {
      throw error(500, 'No response body from agent');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    const stream = new ReadableStream({
      async start(controller) {
        try {
          while (true) {
            const { done, value } = await reader.read();

            if (done) {
              controller.close();
              break;
            }

            const chunk = decoder.decode(value, { stream: true });
            const lines = chunk.split('\n');

            for (const line of lines) {
              if (line.startsWith('data: ')) {
                const data = line.slice(6);
                if (data.trim()) {
                  controller.enqueue(`data: ${data}\n\n`);
                }
              } else if (line.startsWith('event: ')) {
                controller.enqueue(`event: ${line.slice(7)}\n`);
              } else if (line.trim()) {
                controller.enqueue(`data: ${line}\n\n`);
              }
            }
          }
        } catch (err) {
          console.error('Stream error:', err);
          controller.error(err);
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (err) {
    console.error('Interact error:', err);
    throw error(500, err instanceof Error ? err.message : 'Failed to interact with agent');
  }
};