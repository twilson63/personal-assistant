export interface AgentAction {
  id: string;
  timestamp: Date;
  emailId: string;
  emailSubject?: string;
  emailFrom?: string;
  actionType: 'categorize' | 'summarize' | 'filter' | 'respond' | 'forward' | 'archive' | 'delete';
  status: 'pending' | 'success' | 'failed';
  category?: string;
  confidence?: number;
  error?: string;
  duration?: number;
  metadata?: Record<string, unknown>;
}

const HISTORY_STORAGE_KEY = 'agent_action_history_v1';
const MAX_HISTORY_SIZE = 10000;

function generateId(): string {
  return crypto.randomUUID();
}

function loadHistory(): AgentAction[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored).map((action: AgentAction) => ({
        ...action,
        timestamp: new Date(action.timestamp)
      }));
    }
  } catch (e) {
    console.error('Failed to load action history:', e);
  }
  return [];
}

function saveHistory(actions: AgentAction[]): void {
  if (typeof window === 'undefined') return;
  try {
    const trimmed = actions.slice(-MAX_HISTORY_SIZE);
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(trimmed));
  } catch (e) {
    console.error('Failed to save action history:', e);
  }
}

export function logAction(action: Omit<AgentAction, 'id' | 'timestamp'>): AgentAction {
  const actions = loadHistory();
  const newAction: AgentAction = {
    ...action,
    id: generateId(),
    timestamp: new Date()
  };

  actions.push(newAction);
  saveHistory(actions);

  return newAction;
}

export function updateActionStatus(
  id: string,
  status: 'pending' | 'success' | 'failed',
  error?: string,
  duration?: number
): AgentAction | null {
  const actions = loadHistory();
  const index = actions.findIndex(a => a.id === id);

  if (index === -1) return null;

  actions[index] = {
    ...actions[index],
    status,
    ...(error && { error }),
    ...(duration !== undefined && { duration })
  };

  saveHistory(actions);
  return actions[index];
}

export function getActionById(id: string): AgentAction | null {
  const actions = loadHistory();
  return actions.find(a => a.id === id) || null;
}

export function getActionsByEmailId(emailId: string): AgentAction[] {
  const actions = loadHistory();
  return actions.filter(a => a.emailId === emailId);
}

export function queryActionsByDateRange(startDate: Date, endDate: Date): AgentAction[] {
  const actions = loadHistory();
  return actions.filter(a => {
    const ts = a.timestamp.getTime();
    return ts >= startDate.getTime() && ts <= endDate.getTime();
  });
}

export function getActionsByStatus(status: 'pending' | 'success' | 'failed'): AgentAction[] {
  const actions = loadHistory();
  return actions.filter(a => a.status === status);
}

export function getActionsByType(actionType: AgentAction['actionType']): AgentAction[] {
  const actions = loadHistory();
  return actions.filter(a => a.actionType === actionType);
}

export function getTodayActions(): AgentAction[] {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return queryActionsByDateRange(startOfDay, now);
}

export function getWeekActions(): AgentAction[] {
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);
  return queryActionsByDateRange(startOfWeek, now);
}

export function getMonthActions(): AgentAction[] {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  return queryActionsByDateRange(startOfMonth, now);
}

export interface ActionStats {
  total: number;
  successes: number;
  failures: number;
  pending: number;
  successRate: number;
  avgDuration?: number;
  byType: Map<string, { total: number; successes: number; failures: number }>;
  byCategory: Map<string, { total: number; successes: number; failures: number }>;
}

export function getActionStats(startDate?: Date, endDate?: Date): ActionStats {
  const actions = startDate && endDate
    ? queryActionsByDateRange(startDate, endDate)
    : loadHistory();

  const total = actions.length;
  const successes = actions.filter(a => a.status === 'success').length;
  const failures = actions.filter(a => a.status === 'failed').length;
  const pending = actions.filter(a => a.status === 'pending').length;

  const durations = actions
    .filter(a => a.duration !== undefined)
    .map(a => a.duration!);
  const avgDuration = durations.length > 0
    ? durations.reduce((sum, d) => sum + d, 0) / durations.length
    : undefined;

  const byType = new Map<string, { total: number; successes: number; failures: number }>();
  const byCategory = new Map<string, { total: number; successes: number; failures: number }>();

  for (const action of actions) {
    const typeStats = byType.get(action.actionType) || { total: 0, successes: 0, failures: 0 };
    typeStats.total++;
    if (action.status === 'success') typeStats.successes++;
    if (action.status === 'failed') typeStats.failures++;
    byType.set(action.actionType, typeStats);

    if (action.category) {
      const catStats = byCategory.get(action.category) || { total: 0, successes: 0, failures: 0 };
      catStats.total++;
      if (action.status === 'success') catStats.successes++;
      if (action.status === 'failed') catStats.failures++;
      byCategory.set(action.category, catStats);
    }
  }

  return {
    total,
    successes,
    failures,
    pending,
    successRate: total > 0 ? successes / total : 0,
    avgDuration,
    byType,
    byCategory
  };
}

export function clearHistory(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(HISTORY_STORAGE_KEY);
}

export function exportHistory(): string {
  const actions = loadHistory();
  return JSON.stringify(actions, null, 2);
}

export function importHistory(jsonData: string): boolean {
  try {
    const actions = JSON.parse(jsonData).map((a: AgentAction) => ({
      ...a,
      timestamp: new Date(a.timestamp)
    }));
    saveHistory(actions);
    return true;
  } catch (e) {
    console.error('Failed to import history:', e);
    return false;
  }
}