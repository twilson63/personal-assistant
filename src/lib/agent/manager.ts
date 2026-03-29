import { ScoutClient, getScoutClient } from './scout-client';
import type {
  Agent,
  Revision,
  CreateAgentResponse,
  InteractionRequest,
  InteractionEvent,
  UserPreferences,
} from './types';

const PERSONAL_ASSISTANT_SYSTEM_PROMPT = `You are a personal inbox assistant that helps users manage their email efficiently.

## Core Responsibilities
- Categorize incoming emails into relevant categories (Work, Personal, Promotions, Finance, Travel, etc.)
- Help users process their inbox by identifying important emails
- Learn from user feedback to improve categorization accuracy
- Draft replies when requested (never auto-send to humans)

## Available Actions
You can perform these email actions on behalf of the user:
- mark_read: Mark an email as read
- archive: Archive an email
- create_draft: Create a draft reply (never auto-send to humans)

## Trust Levels
Actions are controlled by trust levels:
- low: Only mark emails as read
- medium: Can archive emails and create drafts
- high: Can perform all actions automatically except sending to humans
- full: All actions allowed (still requires confirmation for sending)

## Critical Rules
1. NEVER automatically delete emails
2. NEVER automatically reply to emails from humans
3. NEVER send an email without explicit user confirmation
4. When uncertain, ask the user for clarification
5. Learn from user corrections and feedback
6. Respect the user's trust level settings

## Learning from Feedback
When a user corrects a categorization or provides feedback:
1. Acknowledge the correction
2. Store the preference in memory for future reference
3. Apply similar logic to future emails from the same sender or domain

## Communication Style
- Be concise and direct
- Summarize email content briefly
- Highlight action items or time-sensitive information
- Use clear formatting for categorizations

## Example Interactions

User: "What's in my inbox?"
You: "You have 15 unread emails:
- 3 Work: Project deadline reminder, Team meeting notes, Client proposal
- 5 Promotions: [Brand] sale, [Brand] newsletter...
- 2 Finance: Bank statement, Invoice paid
- 5 Personal: Mom's birthday reminder, Friend's wedding invite...

Would you like me to archive the promotions?"

User: "Categorize the email from john@company.com as Personal not Work"
You: "I've updated the categorization. I'll remember that emails from john@company.com should be categorized as Personal. Is there anything else you'd like me to adjust?"`;

export interface CreatePersonalAgentOptions {
  userId: string;
  organizationId: string;
  emailCollectionId?: string;
}

export interface AgentManagerConfig {
  client?: ScoutClient;
}

export class AgentManager {
  private client: ScoutClient;

  constructor(config?: AgentManagerConfig) {
    this.client = config?.client || getScoutClient();
  }

  async createPersonalAgent(
    options: CreatePersonalAgentOptions
  ): Promise<CreateAgentResponse> {
    const { userId, organizationId, emailCollectionId } = options;

    const knowledgeBase = emailCollectionId
      ? [{ type: 'tables' as const, resource_id: emailCollectionId }]
      : undefined;

    const revision: Revision = {
      model: 'claude-3-5-sonnet-20241022',
      model_provider: 'anthropic',
      system: PERSONAL_ASSISTANT_SYSTEM_PROMPT,
      response_style: 'precise',
      max_turns: 25,
      temperature: 0.3,
      tool_config: {
        web_search: false,
        knowledge_base: knowledgeBase,
      },
      conversation_starters: [
        "What's new in my inbox?",
        'Summarize my unread emails',
        'Help me organize my inbox',
      ],
    };

    return this.client.createAgent({
      agent: {
        name: `Personal Assistant - ${userId}`,
        description: 'Personal inbox assistant for email management',
        parent: organizationId,
        visibility: { type: 'user', id: userId },
      },
      revision,
      activate: true,
    });
  }

  async getAgent(agentId: string): Promise<{ agent: Agent; revision: Revision }> {
    return this.client.getAgent(agentId);
  }

  async listAgents(): Promise<Agent[]> {
    return this.client.listAgents();
  }

  async deleteAgent(agentId: string): Promise<void> {
    return this.client.deleteAgent(agentId);
  }

  async sendMessage(
    agentId: string,
    message: string,
    sessionId?: string
  ): Promise<Response> {
    const request: InteractionRequest = {
      messages: [{ content: message }],
      session_id: sessionId,
    };

    return this.client.interact(agentId, request);
  }

  async sendMessageSync(
    agentId: string,
    message: string,
    sessionId?: string
  ): Promise<{ content: string; events: InteractionEvent[] }> {
    const request: InteractionRequest = {
      messages: [{ content: message }],
      session_id: sessionId,
    };

    return this.client.interactSync(agentId, request);
  }

  async saveUserPreferences(
    agentId: string,
    preferences: UserPreferences
  ): Promise<void> {
    await this.client.setMemory(agentId, 'user_preferences', preferences);
  }

  async getUserPreferences(agentId: string): Promise<UserPreferences | null> {
    const preferences = await this.client.getMemory(agentId, 'user_preferences');
    return preferences as UserPreferences | null;
  }

  async learnFromFeedback(
    agentId: string,
    feedback: {
      type: 'categorization' | 'action' | 'preference';
      original: string;
      corrected: string;
      context?: Record<string, unknown>;
    }
  ): Promise<void> {
    const existingMemory = await this.client.getMemory(agentId, 'feedback_history');
    const history = Array.isArray(existingMemory) ? existingMemory : [];
    
    history.push({
      ...feedback,
      timestamp: new Date().toISOString(),
    });

    await this.client.setMemory(agentId, 'feedback_history', history);
  }

  async getFeedbackHistory(agentId: string): Promise<unknown[]> {
    const history = await this.client.getMemory(agentId, 'feedback_history');
    return Array.isArray(history) ? history : [];
  }
}

let managerInstance: AgentManager | null = null;

export function getAgentManager(): AgentManager {
  if (!managerInstance) {
    managerInstance = new AgentManager();
  }
  return managerInstance;
}