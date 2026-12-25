/**
 * Parses a local date string ("YYYY-MM-DDTHH:mm:ss") strictly in the visitor's own
 * local timezone via the numeric Date constructor so every browser and timezone
 * unlocks at exact local 00:00:00 on December 25 with zero UTC-parsing discrepancies.
 */
export function parseLocalUnlockDate(dateStr: string): Date {
  const match =
    /^(\d{4})-(\d{2})-(\d{2})(?:[T\s](\d{2}):(\d{2})(?::(\d{2}))?)?/.exec(
      dateStr.trim()
    );
  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);
    const hour = match[4] ? Number(match[4]) : 0;
    const minute = match[5] ? Number(match[5]) : 0;
    const second = match[6] ? Number(match[6]) : 0;
    return new Date(year, month, day, hour, minute, second, 0);
  }
  return new Date(dateStr);
}
