export interface FeedbackRecord {
  id: string;
  timestamp: Date;
  emailId: string;
  category: string;
  predictedCategory: string;
  correctedCategory?: string;
  action: string;
  predictedAction?: string;
  userCorrected: boolean;
  correctionReason?: string;
}

export interface AccuracyMetrics {
  totalPredictions: number;
  correctPredictions: number;
  categoryMetrics: Map<string, CategoryMetric>;
  lastUpdated: Date;
}

export interface CategoryMetric {
  categoryName: string;
  total: number;
  correct: number;
  weight: number;
}

const FEEDBACK_STORAGE_KEY = 'agent_feedback_v1';
const METRICS_STORAGE_KEY = 'agent_metrics_v1';

function generateId(): string {
  return crypto.randomUUID();
}

export function recordPrediction(
  emailId: string,
  predictedCategory: string,
  predictedAction?: string
): FeedbackRecord {
  const record: FeedbackRecord = {
    id: generateId(),
    timestamp: new Date(),
    emailId,
    category: predictedCategory,
    predictedCategory,
    predictedAction,
    action: 'pending',
    userCorrected: false
  };
  saveFeedbackRecord(record);
  return record;
}

export function recordUserCorrection(
  emailId: string,
  originalCategory: string,
  correctedCategory: string,
  originalAction: string,
  correctedAction: string,
  reason?: string
): FeedbackRecord[] {
  const records = loadFeedbackRecords();
  let record = records.find(r => r.emailId === emailId && !r.userCorrected);

  if (!record) {
    record = {
      id: generateId(),
      timestamp: new Date(),
      emailId,
      category: correctedCategory,
      predictedCategory: originalCategory,
      action: correctedAction,
      predictedAction: originalAction,
      userCorrected: true,
      correctionReason: reason
    };
    records.push(record);
  } else {
    record.correctedCategory = correctedCategory;
    record.action = correctedAction;
    record.userCorrected = true;
    record.correctionReason = reason;
  }

  saveAllFeedbackRecords(records);
  updateCategoryWeights(records);
  return records;
}

function saveFeedbackRecord(record: FeedbackRecord): void {
  if (typeof window === 'undefined') return;
  try {
    const records = loadFeedbackRecords();
    records.push(record);
    localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(records));
  } catch (e) {
    console.error('Failed to save feedback record:', e);
  }
}

function saveAllFeedbackRecords(records: FeedbackRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(records));
  } catch (e) {
    console.error('Failed to save feedback records:', e);
  }
}

function loadFeedbackRecords(): FeedbackRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem(FEEDBACK_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored).map((r: FeedbackRecord) => ({
        ...r,
        timestamp: new Date(r.timestamp)
      }));
    }
  } catch (e) {
    console.error('Failed to load feedback records:', e);
  }
  return [];
}

export function getFeedbackRecords(limit?: number): FeedbackRecord[] {
  const records = loadFeedbackRecords();
  const sorted = records.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  return limit ? sorted.slice(0, limit) : sorted;
}

export function getFeedbackByEmailId(emailId: string): FeedbackRecord[] {
  const records = loadFeedbackRecords();
  return records.filter(r => r.emailId === emailId);
}

export function calculateAccuracyMetrics(): AccuracyMetrics {
  const records = loadFeedbackRecords();
  const metrics: Map<string, CategoryMetric> = new Map();

  let totalPredictions = 0;
  let correctPredictions = 0;

  for (const record of records) {
    totalPredictions++;

    const isCorrect = !record.userCorrected;
    if (isCorrect) {
      correctPredictions++;
    }

    const catName = record.correctedCategory || record.category;
    const existing = metrics.get(catName);

    if (existing) {
      existing.total++;
      if (isCorrect) existing.correct++;
    } else {
      metrics.set(catName, {
        categoryName: catName,
        total: 1,
        correct: isCorrect ? 1 : 0,
        weight: 1.0
      });
    }
  }

  for (const [_, metric] of metrics) {
    if (metric.total > 0) {
      const accuracy = metric.correct / metric.total;
      metric.weight = Math.max(0.1, Math.min(2.0, accuracy * 2));
    }
  }

  const result: AccuracyMetrics = {
    totalPredictions,
    correctPredictions,
    categoryMetrics: metrics,
    lastUpdated: new Date()
  };

  persistMetrics(result);
  return result;
}

function persistMetrics(metrics: AccuracyMetrics): void {
  if (typeof window === 'undefined') return;
  try {
    const serialized = {
      totalPredictions: metrics.totalPredictions,
      correctPredictions: metrics.correctPredictions,
      lastUpdated: metrics.lastUpdated.toISOString(),
      categoryMetrics: Array.from(metrics.categoryMetrics.entries()).map(([key, value]) => [key, value])
    };
    localStorage.setItem(METRICS_STORAGE_KEY, JSON.stringify(serialized));
  } catch (e) {
    console.error('Failed to persist metrics:', e);
  }
}

export function loadMetrics(): AccuracyMetrics | null {
  if (typeof window === 'undefined') return null;
  try {
    const stored = localStorage.getItem(METRICS_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      const categoryMetrics = new Map<string, CategoryMetric>();
      for (const [key, value] of parsed.categoryMetrics) {
        categoryMetrics.set(key, value as CategoryMetric);
      }
      return {
        totalPredictions: parsed.totalPredictions,
        correctPredictions: parsed.correctPredictions,
        categoryMetrics,
        lastUpdated: new Date(parsed.lastUpdated)
      };
    }
  } catch (e) {
    console.error('Failed to load metrics:', e);
  }
  return null;
}

function updateCategoryWeights(records: FeedbackRecord[]): void {
  const categoryStats: Map<string, { correct: number; total: number }> = new Map();

  for (const record of records) {
    const category = record.correctedCategory || record.category;
    const stats = categoryStats.get(category) || { correct: 0, total: 0 };
    stats.total++;
    if (!record.userCorrected) {
      stats.correct++;
    }
    categoryStats.set(category, stats);
  }

  calculateAccuracyMetrics();
}

export function getCategoryWeight(category: string): number {
  const metrics = loadMetrics();
  if (!metrics) return 1.0;

  const metric = metrics.categoryMetrics.get(category);
  return metric?.weight ?? 1.0;
}

export function getMostMistakenCategories(limit: number = 5): Array<{ category: string; errorRate: number }> {
  const metrics = loadMetrics();
  if (!metrics) return [];

  const errors: Array<{ category: string; errorRate: number }> = [];

  for (const [category, metric] of metrics.categoryMetrics) {
    if (metric.total > 0) {
      const errorRate = (metric.total - metric.correct) / metric.total;
      errors.push({ category, errorRate });
    }
  }

  return errors.sort((a, b) => b.errorRate - a.errorRate).slice(0, limit);
}