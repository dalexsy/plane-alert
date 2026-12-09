/**
 * @plane-alert/shared
 */

export type {
  CountryDetectionResult,
  IcaoCountryRange,
  AdsBPlane,
} from './types';

export {
  getCountryFromIcaoHex,
  getCountryFromRegistration,
  getAircraftCountry,
  getRegistrationPrefixesForCountry,
  isKnownCountry,
  ICAO_LOOKUP_CONFIG,
} from './core/country-detection';

export {
  looksMilitary,
  isBoringMilitaryAircraft,
  normalizeCallsign,
  isMilitaryCallsign,
  isBoringMilitaryCallsign,
  isMilitaryOperator,
  shouldSkipBoringMilitaryFilter,
  BORING_AIRCRAFT_TYPES,
  BORING_MIL_CALLSIGN_PREFIXES,
  MIL_CALLSIGN_PREFIXES,
  MIL_OPERATOR_KEYWORDS,
} from './military/detect/military-detection';

export {
  isLikelyHelicopter,
  hasMeaningfulAircraftModel,
  isJunkAircraftIdentityToken,
  isHelicopterCallsign,
  isHelicopterCategory,
  isHelicopterTypeCode,
} from './military/detect/military-helicopter';

export {
  shouldAlertForAircraft,
  planeFieldsToAdsB,
} from './military/detect/military-alert-gate';
export type { AlertAircraftOptions } from './military/detect/military-alert-gate';

export {
  toRadians,
  toDegrees,
  haversineDistanceKm,
  computeBearing,
  bearingToCardinal,
  formatDistance,
} from './core/geo-utils';

export {
  formatNotificationBody,
  formatNotificationTitle,
  formatHeadingBound,
  formatPlaceAndBearingFromHome,
  joinNotificationParts,
  getQuadrantSymbolForBearing,
  bearingToCardinal8,
  getTrackArrowForCardinal,
  getArrowForDirection,
  getCountryFlagEmoji,
  isCoordinateLikeLocation,
  humanReadableLocation,
} from './notification/notification-formatter';
export type { NotificationData } from './notification/notification-formatter';

export {
  createAircraftLookupMap,
  isAircraftMilitary,
  isMilitaryAircraft,
} from './core/aircraft-db-loader';
export type { AircraftDbEntry, AircraftDbMetadata } from './core/aircraft-db-loader';

export { COMMON_MILITARY_TYPES } from './military/data/military-types';
export type { MilitaryAircraftType } from './military/data/military-types';

export {
  AIRCRAFT_TYPE_NAMES,
  getAircraftTypeName,
} from './aircraft-type-names';
export type { AircraftTypeName } from './aircraft-type-names';

export {
  PUSHOVER_USER_KEY,
  DEFAULT_PUSH_HOME,
  DEFAULT_PUSH_DEVICE_NAMES,
} from './pushover-defaults';

export {
  PUSHOVER_UNRELIABLE_DEVICE_NAMES,
  autoMatchPushoverDevice,
  matchPushoverDeviceName,
  resolvePushoverDeliveryTarget,
  isValidDeviceRegistration,
  householdPushoverDeviceTarget,
} from './pushover-device-match';
export type { PushoverDeviceMatchInput } from './pushover-device-match';