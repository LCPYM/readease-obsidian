/** "HH:MM" -> minutes since midnight; falls back to `fallback` for invalid input. */
export function toMinutes(time: string, fallback: number): number {
  const m = /^(\d{1,2}):(\d{2})$/.exec(time);
  if (!m) return fallback;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) return fallback;
  return h * 60 + min;
}

/** True when `nowMinutes` lies in the night window [start, end); the window may cross midnight. */
export function isNightTime(nowMinutes: number, start: string, end: string): boolean {
  const s = toMinutes(start, 19 * 60);
  const e = toMinutes(end, 7 * 60);
  if (s === e) return false;
  return s < e ? nowMinutes >= s && nowMinutes < e : nowMinutes >= s || nowMinutes < e;
}
