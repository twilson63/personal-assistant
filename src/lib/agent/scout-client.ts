import {
  Agent,
  Revision,
  CreateAgentRequest,
  CreateAgentResponse,
  InteractionRequest,
  InteractionEvent,
} from './types';

export class ScoutClient {
  private apiKey: string;
  private baseUrl: string;

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.SCOUT_API_KEY || '';
    this.baseUrl = 'https://api.scoutos.com';
  }

  private async request<T>(
    path: string,
    options: RequestInit = {}
  ): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        ...options.headers,
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Scout API error (${response.status}): ${error}`);
    }

    return response.json();
  }

  async createAgent(request: CreateAgentRequest): Promise<CreateAgentResponse> {
    const formData = new FormData();
    formData.append('agent', JSON.stringify(request.agent));
    formData.append('revision', JSON.stringify(request.revision));
    
    if (request.agent_id) {
      formData.append('agent_id', request.agent_id);
    }
    
    if (request.activate !== undefined) {
      formData.append('activate', String(request.activate));
    }

    return this.request<CreateAgentResponse>('/agents', {
      method: 'POST',
      body: formData,
    });
  }

  async listAgents(): Promise<Agent[]> {
    return this.request<Agent[]>('/agents');
  }

  async getAgent(agentId: string): Promise<{ agent: Agent; revision: Revision }> {
    return this.request<{ agent: Agent; revision: Revision }>(`/agents/${agentId}`);
  }

  async deleteAgent(agentId: string): Promise<void> {
    await this.request(`/agents/${agentId}`, { method: 'DELETE' });
  }

  async interact(
    agentId: string,
    request: InteractionRequest
  ): Promise<Response> {
    const response = await fetch(`${this.baseUrl}/world/${agentId}/_interact`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Interaction error (${response.status}): ${error}`);
    }

    return response;
  }

  async interactSync(
    agentId: string,
    request: InteractionRequest
  ): Promise<{ content: string; events: InteractionEvent[] }> {
    const response = await fetch(`${this.baseUrl}/world/${agentId}/_interact_sync`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Sync interaction error (${response.status}): ${error}`);
    }

    return response.json();
  }

  async setMemory(
    agentId: string,
    key: string,
    value: unknown
  ): Promise<void> {
    await this.request(`/agents/${agentId}/memory`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ key, value }),
    });
  }

  async getMemory(agentId: string, key: string): Promise<unknown> {
    return this.request(`/agents/${agentId}/memory/${key}`);
  }

  async listMemory(agentId: string): Promise<Record<string, unknown>> {
    return this.request(`/agents/${agentId}/memory`);
  }

  async deleteMemory(agentId: string, key: string): Promise<void> {
    await this.request(`/agents/${agentId}/memory/${key}`, { method: 'DELETE' });
  }
}

let clientInstance: ScoutClient | null = null;

export function getScoutClient(): ScoutClient {
  if (!clientInstance) {
    clientInstance = new ScoutClient();
  }
  return clientInstance;
}