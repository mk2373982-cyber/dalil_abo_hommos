import type { Submission } from '../types';

export interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

export const SUBMISSION_RATE_LIMIT_STORAGE_KEY = 'abh_submission_rate_limit_v1';
export const SUBMISSION_RECEIPTS_STORAGE_KEY = 'abh_submission_receipts_v1';
export const SUBMISSION_MAX_PER_WINDOW = 2;
export const SUBMISSION_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
export const SUBMISSION_BURST_COOLDOWN_MS = 15 * 1000; // 15 seconds between sequential submissions
const MAX_LOCAL_RECEIPTS = 25;

/**
 * Explicit user-facing validation or rate-limit error whose Arabic message is
 * already safe to render in the UI.
 */
export class FriendlySubmissionError extends Error {
  readonly code: string;

  constructor(message: string, code = 'FRIENDLY_SUBMISSION_ERROR') {
    super(message);
    this.name = 'FriendlySubmissionError';
    this.code = code;
  }
}

export interface SubmissionRateLimitCheck {
  allowed: boolean;
  countInWindow: number;
  remainingMs: number;
  remainingMinutes: number;
  reason?: 'window_limit' | 'burst_cooldown';
  message?: string;
}

function getDefaultStorage(): StorageLike | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // localStorage blocked (private mode / sandbox)
  }
  return null;
}

function readTimestamps(nowMs: number, storage: StorageLike | null): number[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(SUBMISSION_RATE_LIMIT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const cutoff = nowMs - SUBMISSION_WINDOW_MS;
    return parsed
      .filter((ts): ts is number => typeof ts === 'number' && Number.isFinite(ts) && ts > cutoff && ts <= nowMs + 60_000)
      .sort((a, b) => a - b);
  } catch {
    return [];
  }
}

export function checkSubmissionRateLimit(
  nowMs = Date.now(),
  storage: StorageLike | null = getDefaultStorage()
): SubmissionRateLimitCheck {
  const recent = readTimestamps(nowMs, storage);
  if (recent.length >= SUBMISSION_MAX_PER_WINDOW) {
    const oldestInWindow = recent[0];
    const remainingMs = Math.max(1000, oldestInWindow + SUBMISSION_WINDOW_MS - nowMs);
    const remainingMinutes = Math.max(1, Math.ceil(remainingMs / 60_000));
    return {
      allowed: false,
      countInWindow: recent.length,
      remainingMs,
      remainingMinutes,
      reason: 'window_limit',
      message: `عذراً، يمكنك إرسال طلبين كحد أقصى كل 10 دقائق لتجنب التكرار. يرجى المحاولة مرة أخرى بعد ${remainingMinutes} ${
        remainingMinutes === 1 ? 'دقيقة' : remainingMinutes === 2 ? 'دقيقتين' : 'دقائق'
      }.`,
    };
  }

  const latest = recent[recent.length - 1];
  if (typeof latest === 'number' && nowMs - latest < SUBMISSION_BURST_COOLDOWN_MS) {
    const remainingMs = Math.max(1000, latest + SUBMISSION_BURST_COOLDOWN_MS - nowMs);
    const remainingSeconds = Math.max(1, Math.ceil(remainingMs / 1000));
    return {
      allowed: false,
      countInWindow: recent.length,
      remainingMs,
      remainingMinutes: 1,
      reason: 'burst_cooldown',
      message: `تم إرسال طلبك السابق للتو. يرجى الانتظار ${remainingSeconds} ثانية قبل إرسال طلب جديد.`,
    };
  }

  return {
    allowed: true,
    countInWindow: recent.length,
    remainingMs: 0,
    remainingMinutes: 0,
  };
}

export function recordSubmissionTimestamp(
  nowMs = Date.now(),
  storage: StorageLike | null = getDefaultStorage()
): number[] {
  const recent = readTimestamps(nowMs, storage);
  const next = [...recent, nowMs].slice(-10);
  if (storage) {
    try {
      storage.setItem(SUBMISSION_RATE_LIMIT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  }
  return next;
}

export function saveLocalSubmissionReceipt(
  submission: Submission,
  storage: StorageLike | null = getDefaultStorage()
): void {
  if (!storage || !submission.trackingToken) return;
  try {
    const raw = storage.getItem(SUBMISSION_RECEIPTS_STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Submission[]) : [];
    const existing = Array.isArray(parsed) ? parsed : [];
    const filtered = existing.filter(
      (item) => item && item.trackingToken !== submission.trackingToken
    );
    const next = [submission, ...filtered].slice(0, MAX_LOCAL_RECEIPTS);
    storage.setItem(SUBMISSION_RECEIPTS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

export function readLocalSubmissionReceipt(
  token: string,
  storage: StorageLike | null = getDefaultStorage()
): Submission | null {
  if (!storage || !token.trim()) return null;
  const clean = token.trim();
  try {
    const raw = storage.getItem(SUBMISSION_RECEIPTS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    const match = parsed.find(
      (item): item is Submission =>
        Boolean(item) &&
        typeof item === 'object' &&
        ((item as Submission).trackingToken === clean || (item as Submission).id === clean)
    );
    return match || null;
  } catch {
    return null;
  }
}

function extractTechnicalErrorDetails(error: unknown): {
  code: string;
  rawMessage: string;
  isFirestoreJson: boolean;
} {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';
  const rawMessage = error instanceof Error ? error.message : String(error ?? '');
  let innerError = rawMessage;
  let isFirestoreJson = false;

  if (rawMessage.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(rawMessage) as { error?: unknown; operationType?: unknown };
      if (parsed && typeof parsed === 'object' && ('error' in parsed || 'operationType' in parsed)) {
        isFirestoreJson = true;
        if (typeof parsed.error === 'string') {
          innerError = parsed.error;
        }
      }
    } catch {
      // not JSON
    }
  }

  return { code, rawMessage: innerError, isFirestoreJson };
}

/**
 * Translates Firebase Auth / Firestore permission / rate-limit errors into
 * polite, user-friendly Arabic messages while logging the full technical error
 * strictly to `console.error`.
 */
export function mapCitizenWriteErrorToArabic(
  error: unknown,
  fallbackMessage = 'تعذر إرسال الطلب حالياً، يرجى التحقق من البيانات والمحاولة مرة أخرى بعد قليل.'
): string {
  console.error('[CitizenWriteError]', error);

  if (error instanceof FriendlySubmissionError) {
    return error.message;
  }

  const { code, rawMessage, isFirestoreJson } = extractTechnicalErrorDetails(error);
  const combined = `${code} ${rawMessage}`.toLowerCase();

  if (
    combined.includes('auth/operation-not-allowed') ||
    combined.includes('auth/admin-restricted-operation')
  ) {
    return 'خدمة إرسال الطلبات للزوار غير مفعّلة مؤقتاً في إعدادات المصادقة، يرجى المحاولة لاحقاً أو التواصل مع الإدارة.';
  }

  if (
    combined.includes('auth/network-request-failed') ||
    combined.includes('unavailable') ||
    combined.includes('failed to get document because the client is offline') ||
    combined.includes('client is offline') ||
    combined.includes('network')
  ) {
    return 'تعذر الاتصال بالخادم حالياً، يرجى التحقق من اتصال الإنترنت والمحاولة مرة أخرى.';
  }

  if (combined.includes('resource-exhausted') || combined.includes('quota')) {
    return 'تم تجاوز الحد المسموح مؤقتاً، يرجى الانتظار قليلاً والمحاولة مرة أخرى.';
  }

  if (
    combined.includes('permission-denied') ||
    combined.includes('missing or insufficient permissions') ||
    isFirestoreJson
  ) {
    return 'فشل إرسال الطلب بسبب صلاحيات الحفظ أو تجاوز الحد المسموح، حاول مرة أخرى بعد قليل.';
  }

  // Never leak raw English Firebase/technical stack messages into the UI
  const looksTechnical =
    /[a-z]+\/[a-z-]+/i.test(rawMessage) ||
    /firebase|firestore|permission|insufficient|transaction|failed-precondition|aborted/i.test(
      rawMessage
    );

  if (!rawMessage.trim() || looksTechnical) {
    return fallbackMessage;
  }

  return rawMessage;
}
