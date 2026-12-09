/** Bearing, quadrant, and heading formatters for lock-screen notification bodies. */

import {
  humanReadableLocation,
  joinNotificationParts,
} from './notification-formatter-location';

const QUADRANT_SECTORS: ReadonlyArray<{ symbol: string; centerDeg: number }> = [
  { symbol: '◴', centerDeg: 285 },
  { symbol: '◵', centerDeg: 225 },
  { symbol: '◶', centerDeg: 135 },
  { symbol: '◷', centerDeg: 45 },
];

const TRACK_ARROW_BY_CARDINAL8: Record<string, string> = {
  N: '\u2B60',
  NE: '\u2B61',
  E: '\u2B62',
  SE: '\u2B63',
  S: '\u2B64',
  SW: '\u2B65',
  NW: '\u2B66',
  W: '\u2B67',
};

const CARDINAL8 = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;

function normalizeBearingDegrees(bearing: number): number {
  return ((bearing % 360) + 360) % 360;
}

function angularDistanceDeg(a: number, b: number): number {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

export function getQuadrantSymbolForBearing(bearing: number): string {
  const b = normalizeBearingDegrees(bearing);
  let best = QUADRANT_SECTORS[0];
  let bestDist = Infinity;
  for (const sector of QUADRANT_SECTORS) {
    const dist = angularDistanceDeg(b, sector.centerDeg);
    if (dist < bestDist) {
      bestDist = dist;
      best = sector;
    }
  }
  return best.symbol;
}

export function bearingToCardinal8(bearing: number): string {
  const index = Math.round(normalizeBearingDegrees(bearing) / 45) % 8;
  return CARDINAL8[index];
}

export function getTrackArrowForCardinal(cardinal8: string): string {
  return TRACK_ARROW_BY_CARDINAL8[cardinal8.toUpperCase()] ?? '';
}

export function formatPlaceAndBearingFromHome(
  location?: string,
  direction?: string,
  bearing?: number,
): string | undefined {
  const place = humanReadableLocation(location);
  const dir = direction?.trim().toUpperCase();
  const quadrant =
    bearing != null && Number.isFinite(bearing)
      ? getQuadrantSymbolForBearing(bearing)
      : undefined;
  if (place && dir && quadrant) return joinNotificationParts([place, quadrant, dir]);
  if (place && dir) return joinNotificationParts([place, dir]);
  if (place && quadrant) return joinNotificationParts([place, quadrant]);
  if (place) return place;
  if (dir && quadrant) return joinNotificationParts([quadrant, dir]);
  if (dir) return dir;
  if (quadrant) return quadrant;
  return undefined;
}

export function formatHeadingBound(planeHeading: number): string {
  const cardinal = bearingToCardinal8(planeHeading);
  const arrow = getTrackArrowForCardinal(cardinal);
  return arrow ? `${arrow} ${cardinal}` : cardinal;
}