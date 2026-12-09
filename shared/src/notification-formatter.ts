/**
 * Shared notification formatting logic used by both frontend and backend
 */

import {
  formatHeadingBound,
  formatPlaceAndBearingFromHome,
} from './notification-formatter-bearing';
import { joinNotificationParts } from './notification-formatter-location';

export {
  getArrowForDirection,
  humanReadableLocation,
  isCoordinateLikeLocation,
  joinNotificationParts,
} from './notification-formatter-location';
export {
  bearingToCardinal8,
  formatHeadingBound,
  formatPlaceAndBearingFromHome,
  getQuadrantSymbolForBearing,
  getTrackArrowForCardinal,
} from './notification-formatter-bearing';

const VERTICAL_RATE_THRESHOLD_FT_MIN = 64;

export interface NotificationData {
  callsign?: string;
  icao: string;
  direction?: string;
  bearing?: number;
  planeHeading?: number;
  flagEmoji?: string;
  operator?: string;
  speed?: number;
  speedUnit: 'mph' | 'km/h';
  altitude?: number;
  altitudeUnit: 'ft' | 'm';
  verticalRate?: number;
  location?: string;
  route?: string;
}

export function getCountryFlagEmoji(countryCode: string): string {
  if (!countryCode || countryCode === 'Unknown' || countryCode.length !== 2) {
    return '🏳️';
  }

  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map((char) => 0x1f1e6 - 65 + char.charCodeAt(0));

  return String.fromCodePoint(...codePoints);
}

export function formatNotificationTitle(
  flagEmoji?: string,
  model?: string,
  callsign?: string,
  icao?: string,
  operator?: string,
): string {
  const m = cleanNotificationField(model);
  const op = cleanNotificationField(operator);
  const cs = cleanNotificationField(callsign);
  const hex = icao?.trim().toUpperCase();

  let title: string;
  if (m) title = op ? joinNotificationParts([m, op]) : m;
  else if (cs) title = cs;
  else if (op) title = op;
  else if (hex) title = hex;
  else title = 'Aircraft nearby';

  const flag = flagEmoji?.trim();
  return flag ? `${flag} ${title}` : title;
}

function cleanNotificationField(value?: string | null): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  const lower = trimmed.toLowerCase();
  if (lower === 'undefined' || lower === 'null' || lower === 'unknown') return undefined;
  return trimmed;
}

export function formatNotificationBody(
  data: NotificationData,
  _skipCallsignInBody = false,
): string {
  const placeBearing = formatPlaceAndBearingFromHome(
    data.location,
    data.direction,
    data.bearing,
  );

  const headingPart =
    data.planeHeading !== undefined && Number.isFinite(data.planeHeading)
      ? formatHeadingBound(data.planeHeading)
      : undefined;

  let altitudePart: string | undefined;
  if (data.altitude && data.altitude > 0) {
    const formattedAlt = Math.round(data.altitude).toLocaleString('en-US');
    let altitudeText = `${formattedAlt} ${data.altitudeUnit}`;
    if (data.verticalRate && Math.abs(data.verticalRate) > VERTICAL_RATE_THRESHOLD_FT_MIN) {
      altitudeText += data.verticalRate > 0 ? ' ↑' : ' ↓';
    }
    altitudePart = altitudeText;
  }

  return joinNotificationParts([placeBearing, headingPart, altitudePart]);
}