export type ModelProvider = 'open_ai' | 'anthropic' | 'google';

export type ResponseStyle = 'precise' | 'balanced' | 'creative' | 'experimental' | 'json';

export interface Visibility {
  type: 'organization' | 'user';
  id: string;
}

export interface KnowledgeBaseConfig {
  type: 'tables';
  resource_id: string;
}

export interface IntegrationConfig {
  type: 'integration';
  resource_id: string;
}

export interface WorkflowConfig {
  type: 'workflow';
  resource_id: string;
}

export interface ToolConfig {
  web_search?: boolean;
  code_execution?: boolean;
  knowledge_base?: KnowledgeBaseConfig[] | boolean;
  integrations?: IntegrationConfig[];
  workflows?: WorkflowConfig[];
}

export interface Agent {
  id: string;
  name: string;
  description?: string;
  parent: string;
  visibility: Visibility;
  active_revision?: string;
  created_at: string;
  updated_at: string;
}

export interface Revision {
  id?: string;
  model: string;
  model_provider: ModelProvider;
  system: string;
  temperature?: number;
  response_style?: ResponseStyle;
  max_tokens?: number;
  max_turns?: number;
  tool_config?: ToolConfig;
  conversation_starters?: string[];
}

export interface CreateAgentRequest {
  agent: {
    name: string;
    description?: string;
    parent: string;
    visibility: Visibility;
  };
  revision: Revision;
  agent_id?: string;
  activate?: boolean;
}

export interface CreateAgentResponse {
  agent: Agent;
  revision: Revision;
}

export interface Message {
  content: string;
  role?: 'user' | 'assistant';
}

export interface InteractionRequest {
  messages: Message[];
  metadata?: Record<string, unknown>;
  session_id?: string;
  callback_url?: string;
}

export interface InteractionEvent {
  type: 'text' | 'tool_use' | 'tool_result' | 'error' | 'done';
  data: unknown;
}

export interface MemoryEntry {
  id: string;
  agent_id: string;
  key: string;
  value: unknown;
  created_at: string;
  updated_at: string;
}

export interface ActionDefinition {
  id: string;
  name: string;
  description: string;
  parameters: Record<string, unknown>;
  trust_level: 'low' | 'medium' | 'high';
}

export interface EmailAction extends ActionDefinition {
  id: 'mark_read' | 'archive' | 'create_draft';
  email_id: string;
  data?: Record<string, unknown>;
}

export type TrustLevel = 'low' | 'medium' | 'high' | 'full';

export interface UserPreferences {
  auto_categorize: boolean;
  notification_level: 'all' | 'important' | 'none';
  trusted_senders: string[];
  blocked_senders: string[];
  categories: Record<string, string[]>;
}