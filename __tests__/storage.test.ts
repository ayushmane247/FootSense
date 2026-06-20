import { saveEntry, getAllEntries, getLatestResult, clearAll } from '../lib/storage';
import { LogEntry, CalculatedResult } from '../lib/validation';

describe('Storage Module', () => {
  const mockLogEntry: LogEntry = {
    date: '2026-06-20',
    transport: [{ mode: 'car', km: 10 }],
    electricityKwh: 15,
    electricityRegion: 'india',
    dietType: 'vegan',
    wasteRecycles: true,
  };

  const mockResult: CalculatedResult = {
    transport: 2.1,
    electricity: 10.65,
    diet: 2.89,
    total: 15.64,
    footSenseScore: 40,
    annualProjection: 5708.6,
    carEquivalent: 74.4,
    treeEquivalent: 260.6,
    biggestContributor: 'electricity',
  };

  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  it('saves an entry and result to empty storage', () => {
    saveEntry(mockLogEntry, mockResult);
    
    const entriesStr = localStorage.getItem('carbon_log_entries');
    const resultsStr = localStorage.getItem('carbon_results');
    const updatedStr = localStorage.getItem('carbon_last_updated');
    
    expect(entriesStr).toBeTruthy();
    expect(resultsStr).toBeTruthy();
    expect(updatedStr).toBeTruthy();

    const parsedEntries = JSON.parse(entriesStr!);
    expect(parsedEntries).toHaveLength(1);
    expect(parsedEntries[0]).toEqual(mockLogEntry);
  });

  it('prepends newest entries first', () => {
    saveEntry(mockLogEntry, mockResult);

    const newLogEntry = { ...mockLogEntry, date: '2026-06-21' };
    saveEntry(newLogEntry, mockResult);

    const { entries } = getAllEntries();
    expect(entries).toHaveLength(2);
    expect(entries[0].date).toBe('2026-06-21'); // newest first
  });

  it('retrieves all entries and results', () => {
    saveEntry(mockLogEntry, mockResult);
    const { entries, results } = getAllEntries();
    expect(entries).toHaveLength(1);
    expect(results).toHaveLength(1);
    expect(entries[0]).toEqual(mockLogEntry);
    expect(results[0]).toEqual(mockResult);
  });

  it('retrieves latest result correctly', () => {
    saveEntry(mockLogEntry, mockResult);
    
    const newResult = { ...mockResult, total: 99 };
    saveEntry({ ...mockLogEntry, date: '2026-06-21' }, newResult);

    const latest = getLatestResult();
    expect(latest).toEqual(newResult);
  });

  it('returns null for latest result when storage is empty', () => {
    expect(getLatestResult()).toBeNull();
  });

  it('returns empty arrays when storage is empty', () => {
    const { entries, results } = getAllEntries();
    expect(entries).toEqual([]);
    expect(results).toEqual([]);
  });

  it('returns safe defaults when JSON is corrupted', () => {
    localStorage.setItem('carbon_log_entries', '{ invalid json }');
    localStorage.setItem('carbon_results', '{ invalid json }');
    
    const { entries, results } = getAllEntries();
    expect(entries).toEqual([]);
    expect(results).toEqual([]);
    expect(getLatestResult()).toBeNull();
  });

  it('clears all data', () => {
    saveEntry(mockLogEntry, mockResult);
    clearAll();
    
    expect(localStorage.getItem('carbon_log_entries')).toBeNull();
    expect(localStorage.getItem('carbon_results')).toBeNull();
    expect(localStorage.getItem('carbon_last_updated')).toBeNull();
    
    const { entries } = getAllEntries();
    expect(entries).toHaveLength(0);
  });

  it('never throws on quota exceeded', () => {
    const spy = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });

    // Should not throw
    expect(() => saveEntry(mockLogEntry, mockResult)).not.toThrow();
    
    spy.mockRestore();
  });
});
