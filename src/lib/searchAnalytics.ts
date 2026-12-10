import { normalizeArabic } from './arabicSearch';

export const SEARCH_DEBOUNCE_MS = 400;
export const SEARCH_ANALYTICS_IDLE_MS = 1500;
export const SEARCH_ANALYTICS_MIN_LENGTH = 3;
export const SEARCH_ANALYTICS_SESSION_MAX = 15;

const LOGGED_ANALYTICS_SESSION_KEY = 'abh_logged_search_analytics_v1';
const memoryLoggedKeys = new Set<string>();

function buildAnalyticsDedupKey(
  eventType: 'search' | 'zero_search' | 'call_click' | 'whatsapp_click',
  value: string
): string {
  return `${eventType}:${normalizeArabic(value) || value.trim().toLowerCase()}`;
}

function readLoggedKeys(storage?: Pick<Storage, 'getItem'>): Set<string> {
  const keys = new Set<string>(memoryLoggedKeys);
  try {
    const store = storage ?? (typeof sessionStorage !== 'undefined' ? sessionStorage : undefined);
    if (!store) return keys;
    const raw = store.getItem(LOGGED_ANALYTICS_SESSION_KEY);
    if (!raw) return keys;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      for (const item of parsed) {
        if (typeof item === 'string' && item) {
          keys.add(item);
        }
      }
    }
  } catch {
    // ignore private-mode or restricted storage errors
  }
  return keys;
}

/**
 * Validates whether a search / zero_search analytics event should be logged:
 * - Normalized query must be >= 3 characters.
 * - Same (eventType, normalizedQuery) must never be logged more than once per browser session.
 * - Session total stays capped (`SEARCH_ANALYTICS_SESSION_MAX`) to protect Firestore write quota.
 */
export function shouldLogSearchAnalytics(
  rawQuery: string,
  eventType: 'search' | 'zero_search',
  storage?: Pick<Storage, 'getItem'>
): boolean {
  const norm = normalizeArabic(rawQuery);
  if (norm.length < SEARCH_ANALYTICS_MIN_LENGTH) {
    return false;
  }
  const logged = readLoggedKeys(storage);
  if (logged.size >= SEARCH_ANALYTICS_SESSION_MAX) {
    return false;
  }
  const key = buildAnalyticsDedupKey(eventType, norm);
  return !logged.has(key);
}

/**
 * Checks whether any analytics click/search key has already been recorded in this session.
 */
export function hasLoggedAnalyticsInSession(
  eventType: 'search' | 'zero_search' | 'call_click' | 'whatsapp_click',
  identifier: string,
  storage?: Pick<Storage, 'getItem'>
): boolean {
  const logged = readLoggedKeys(storage);
  if (logged.size >= SEARCH_ANALYTICS_SESSION_MAX) return true;
  return logged.has(buildAnalyticsDedupKey(eventType, identifier));
}

/**
 * Marks a search or interaction key as logged for the current session.
 */
export function markAnalyticsLoggedInSession(
  eventType: 'search' | 'zero_search' | 'call_click' | 'whatsapp_click',
  identifier: string,
  storage?: Pick<Storage, 'getItem' | 'setItem'>
): void {
  const key = buildAnalyticsDedupKey(eventType, identifier);
  memoryLoggedKeys.add(key);
  try {
    const store = storage ?? (typeof sessionStorage !== 'undefined' ? sessionStorage : undefined);
    if (!store) return;
    const merged = Array.from(readLoggedKeys(store)).slice(0, SEARCH_ANALYTICS_SESSION_MAX * 2);
    store.setItem(LOGGED_ANALYTICS_SESSION_KEY, JSON.stringify(merged));
  } catch {
    // ignore storage restriction errors
  }
}

export function resetMemorySearchAnalyticsForTests(): void {
  memoryLoggedKeys.clear();
}
