import { z } from 'zod';
import { LogEntry, CalculatedResult, LogEntrySchema, CalculatedResultSchema } from './validation';

const KEYS = {
  ENTRIES: 'carbon_log_entries',
  RESULTS: 'carbon_results',
  LAST_UPDATED: 'carbon_last_updated',
};

/**
 * Safely parses JSON string from localStorage, validating against schema.
 * Returns empty array if parse fails or validation fails.
 */
function getSafeArray<T>(key: string, schema: z.ZodTypeAny): T[] {
  try {
    const dataStr = localStorage.getItem(key);
    if (!dataStr) return [];
    
    const parsed = JSON.parse(dataStr);
    if (!Array.isArray(parsed)) return [];

    // Filter out items that fail schema validation
    return parsed.filter(item => {
      const result = schema.safeParse(item);
      if (!result.success) {
        console.error('Validation failed for storage item:', result.error);
        return false;
      }
      return true;
    });
  } catch (error) {
    console.error(`Failed to parse storage key ${key}:`, error);
    return [];
  }
}

export function getAllEntries(): { entries: LogEntry[]; results: CalculatedResult[] } {
  try {
    const entries = getSafeArray<LogEntry>(KEYS.ENTRIES, LogEntrySchema);
    const results = getSafeArray<CalculatedResult>(KEYS.RESULTS, CalculatedResultSchema);
    return { entries, results };
  } catch {
    return { entries: [], results: [] };
  }
}

export function saveEntry(entry: LogEntry, result: CalculatedResult): void {
  try {
    const { entries, results } = getAllEntries();
    
    // Prepend newest first
    const newEntries = [entry, ...entries];
    const newResults = [result, ...results];
    
    // Sort by date descending (newest first)
    // Note: since we prepend, it's mostly sorted, but this ensures strict ordering
    const combined = newEntries.map((e, i) => ({ e, r: newResults[i] }));
    combined.sort((a, b) => new Date(b.e.date).getTime() - new Date(a.e.date).getTime());
    
    const sortedEntries = combined.map(c => c.e);
    const sortedResults = combined.map(c => c.r);

    localStorage.setItem(KEYS.ENTRIES, JSON.stringify(sortedEntries));
    localStorage.setItem(KEYS.RESULTS, JSON.stringify(sortedResults));
    localStorage.setItem(KEYS.LAST_UPDATED, new Date().toISOString());
  } catch (error) {
    console.error('Failed to save entry to storage:', error);
  }
}

export function getLatestResult(): CalculatedResult | null {
  try {
    const { results } = getAllEntries();
    if (results.length === 0) return null;
    return results[0]; // Already sorted newest first
  } catch {
    return null;
  }
}

export function clearAll(): void {
  try {
    localStorage.removeItem(KEYS.ENTRIES);
    localStorage.removeItem(KEYS.RESULTS);
    localStorage.removeItem(KEYS.LAST_UPDATED);
  } catch (error) {
    console.error('Failed to clear storage:', error);
  }
}
