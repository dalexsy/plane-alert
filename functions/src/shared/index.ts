/**
 * @plane-alert/shared
 *
 * Shared aircraft detection and classification logic
 * for Plane Alert frontend and backend systems
 */

// Export types
export type {
  CountryDetectionResult,
  IcaoCountryRange,
  AdsBPlane,
} from './types';

// Export country detection functions
export {
  getCountryFromIcaoHex,
  getCountryFromRegistration,
  getAircraftCountry,
  getRegistrationPrefixesForCountry,
  isKnownCountry,
  ICAO_LOOKUP_CONFIG,
} from './core/country-detection';

// Export military detection functions
export {
  looksMilitary,
  normalizeCallsign,
  isMilitaryCallsign,
  isMilitaryOperator,
  BORING_AIRCRAFT_TYPES,
  MIL_CALLSIGN_PREFIXES,
  MIL_OPERATOR_KEYWORDS,
} from './military/military-detection';

// Export geo utilities
export {
  toRadians,
  toDegrees,
  haversineDistanceKm,
  computeBearing,
  bearingToCardinal,
  formatDistance,
} from './core/geo-utils';

// Export notification formatting
export {
  formatNotificationBody,
  getArrowForDirection,
  getCountryFlagEmoji,
} from './notification-formatter';
export type { NotificationData } from './notification-formatter';
