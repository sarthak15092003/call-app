export const IST_TIME_ZONE = 'Asia/Kolkata';
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

/**
 * Parses a timestamp string or epoch ms into UTC epoch milliseconds.
 * Google Sheet call logs from Apps Script are formatted in Asia/Kolkata (IST)
 * without an explicit timezone suffix (e.g. "28-Dec-2026 12:13:21 PM").
 * When parsed on a UTC server (e.g. Vercel), naive Date.parse treats those as UTC,
 * causing a +5h30m shift when rendered in IST. This parser assumes IST (+05:30)
 * whenever no timezone is present.
 */
export function parseSheetTimestampMs(raw: unknown): number {
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  const s = String(raw ?? '').trim();
  if (!s) return NaN;

  // Explicit timezone already present (Z, +05:30, -0400, GMT, UTC)
  if (/(Z|[+-]\d{2}:?\d{2}|GMT|UTC)$/i.test(s)) {
    return Date.parse(s);
  }

  // Trailing "IST" -> convert to "+05:30" for reliable V8 parsing
  if (/\bIST$/i.test(s)) {
    const withOffset = s.replace(/\s+IST$/i, ' +05:30');
    const parsed = Date.parse(withOffset);
    if (!Number.isNaN(parsed)) return parsed;
  }

  // ISO-8601 without timezone (e.g. "2026-12-28T12:13:21" or "...12:13:21.000")
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(s)) {
    const parsed = Date.parse(`${s}+05:30`);
    if (!Number.isNaN(parsed)) return parsed;
  }

  // Standard Apps Script / readable strings (e.g. "28-Dec-2026 12:13:21 PM")
  const withIst = Date.parse(`${s} +05:30`);
  if (!Number.isNaN(withIst)) return withIst;

  // Fallback for DD/MM/YYYY or DD-MM-YYYY with optional time (12h or 24h)
  const dmyMatch = s.match(
    /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})(?:[, T]+(\d{1,2}):(\d{2})(?::(\d{2}))?(?:\s*(AM|PM))?)?$/i
  );
  if (dmyMatch) {
    const day = parseInt(dmyMatch[1], 10);
    const month = parseInt(dmyMatch[2], 10);
    const year = parseInt(dmyMatch[3], 10);
    let hour = dmyMatch[4] ? parseInt(dmyMatch[4], 10) : 0;
    const min = dmyMatch[5] ? parseInt(dmyMatch[5], 10) : 0;
    const sec = dmyMatch[6] ? parseInt(dmyMatch[6], 10) : 0;
    const ampm = (dmyMatch[7] || '').toUpperCase();
    if (ampm === 'PM' && hour < 12) hour += 12;
    if (ampm === 'AM' && hour === 12) hour = 0;
    return Date.UTC(year, month - 1, day, hour, min, sec) - IST_OFFSET_MS;
  }

  return Date.parse(s);
}

export function toIstDateKey(raw: unknown): string {
  const ms = parseSheetTimestampMs(raw);
  if (Number.isNaN(ms)) return '';
  return new Date(ms).toLocaleDateString('en-CA', { timeZone: IST_TIME_ZONE });
}

export function getIstHour(raw: unknown): number {
  const ms = parseSheetTimestampMs(raw);
  if (Number.isNaN(ms)) return -1;
  const hourStr = new Date(ms).toLocaleString('en-US', {
    timeZone: IST_TIME_ZONE,
    hour: '2-digit',
    hour12: false,
  });
  const hour = parseInt(hourStr, 10);
  return hour === 24 ? 0 : hour;
}

export function formatIstDateTime(
  raw: unknown,
  options?: Intl.DateTimeFormatOptions,
  locale = 'en-US'
): string {
  const ms = parseSheetTimestampMs(raw);
  if (Number.isNaN(ms)) return String(raw ?? '');
  return new Date(ms).toLocaleString(locale, {
    ...options,
    timeZone: IST_TIME_ZONE,
  });
}

export function formatIstTime(
  raw: unknown,
  options?: Intl.DateTimeFormatOptions,
  locale = 'en-US'
): string {
  const ms = parseSheetTimestampMs(raw);
  if (Number.isNaN(ms)) return String(raw ?? '');
  return new Date(ms).toLocaleTimeString(locale, {
    ...options,
    timeZone: IST_TIME_ZONE,
  });
}

export function formatIstDate(
  raw: unknown,
  options?: Intl.DateTimeFormatOptions,
  locale = 'en-US'
): string {
  const ms = parseSheetTimestampMs(raw);
  if (Number.isNaN(ms)) return String(raw ?? '');
  return new Date(ms).toLocaleDateString(locale, {
    ...options,
    timeZone: IST_TIME_ZONE,
  });
}
