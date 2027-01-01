/** Pure helpers for the per-device settings (phone, tablet, desktop). */

export type DeviceKind = 'phone' | 'tablet' | 'desktop';

/** Before 1.2.0 a device was known by screen size and system, e.g. device_390x844_ios. */
const LEGACY_ID = /^device_(\d+)x(\d+)_([a-z]+)$/;

function legacyKind(id: string): DeviceKind | null {
  const match = LEGACY_ID.exec(id);
  if (!match) return null;
  if (match[3] !== 'ios' && match[3] !== 'android') return 'desktop';
  // phones are narrower than 600px on their short side
  return Math.min(Number(match[1]), Number(match[2])) < 600 ? 'phone' : 'tablet';
}

/**
 * The old entry to start a new profile from: this very screen if it was saved,
 * otherwise the last one of the same kind.
 */
export function findLegacyId(ids: string[], ownLegacyId: string, kind: DeviceKind): string | null {
  if (ids.indexOf(ownLegacyId) !== -1) return ownLegacyId;
  const sameKind = ids.filter(id => legacyKind(id) === kind);
  return sameKind[sameKind.length - 1] ?? null;
}
