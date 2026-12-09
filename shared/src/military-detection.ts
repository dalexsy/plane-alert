/** Military aircraft detection and classification logic */

import type { AdsBPlane } from './types';
import { getAircraftTypeName } from './aircraft-type-names';
import { BORING_AIRCRAFT_TYPES } from './military-boring-types';
import {
  BORING_MIL_CALLSIGN_PREFIXES,
  MIL_CALLSIGN_PREFIXES,
  MIL_OPERATOR_KEYWORDS,
} from './military-callsign-data';
import {
  BORING_MIL_DESC_PATTERN,
  INTERESTING_BORING_OVERRIDE_DESC,
  INTERESTING_MIL_DESC_PATTERN,
} from './military-detection-patterns';
import {
  hasMeaningfulAircraftModel,
  isJunkAircraftIdentityToken,
  isLikelyHelicopter,
} from './military-helicopter';

export { BORING_AIRCRAFT_TYPES } from './military-boring-types';
export {
  BORING_MIL_CALLSIGN_PREFIXES,
  MIL_CALLSIGN_PREFIXES,
  MIL_OPERATOR_KEYWORDS,
} from './military-callsign-data';


/**
 * Normalizes a callsign by removing non-alphanumeric characters
 */
export function normalizeCallsign(value?: string | null): string {
  if (!value) {
    return '';
  }
  return value.replace(/[^A-Z0-9]/gi, '').toUpperCase();
}

/**
 * Determines if an aircraft looks like an interesting military aircraft
 *
 * Logic:
 * 1. Must have military flag (mil=true) OR database flags (dbFlags=1)
 * 2. Must NOT be a boring aircraft type (trainers, business jets, etc.)
 *
 * @param plane Aircraft data from ADS-B API
 * @returns true if aircraft is interesting military, false otherwise
 */

/**
 * Boring-type filter applies when mil/dbFlags mark an aircraft military but the ICAO
 * type is usually a civilian airframe (A332, GLEX, CL35, …). Skip only for roles that
 * are interesting despite the type code — e.g. KC-46 on a non-boring type. Boring
 * types are checked first, so A330 MRTT/MMF tracks stay filtered.
 */
export function shouldSkipBoringMilitaryFilter(plane: AdsBPlane): boolean {
  const desc = (plane.desc || '').toUpperCase();
  return INTERESTING_BORING_OVERRIDE_DESC.test(desc);
}

function getNormalizedTypeCode(plane: AdsBPlane): string {
  const raw = (plane.t || plane.type || '').toUpperCase().replace(/[-\s]/g, '');
  if (!raw || isJunkAircraftIdentityToken(raw)) return '';
  return raw;
}

function matchesBoringAircraftTypeOrDesc(
  normalizedType: string,
  desc: string,
): boolean {
  if (
    normalizedType &&
    BORING_AIRCRAFT_TYPES.some((boring) => normalizedType.includes(boring))
  ) {
    return true;
  }

  if (!desc) {
    return false;
  }

  const descUpper = desc.toUpperCase();
  if (BORING_MIL_DESC_PATTERN.test(descUpper)) {
    return true;
  }

  const descNormalized = descUpper.replace(/[-\s]/g, '');
  if (BORING_AIRCRAFT_TYPES.some((boring) => descNormalized.includes(boring))) {
    return true;
  }

  return BORING_AIRCRAFT_TYPES.some((boring) => {
    const modelName = getAircraftTypeName(boring);
    if (!modelName || modelName === boring) {
      return false;
    }
    return descUpper.includes(modelName.toUpperCase());
  });
}

/**
 * Returns true when a military-flagged aircraft is a trainer, transport,
 * business jet, or other type that should not trigger push notifications.
 */
export function isBoringMilitaryAircraft(plane: AdsBPlane): boolean {
  const callsign = plane.flight || plane.callsign;
  if (isBoringMilitaryCallsign(callsign)) {
    return true;
  }

  // Rescue / utility mil helis without a real model (RESQ, category A7, …).
  // With a type/desc we keep existing boring-type filters so Apaches etc. can alert.
  if (isLikelyHelicopter(plane) && !hasMeaningfulAircraftModel(plane)) {
    return true;
  }

  const normalizedType = getNormalizedTypeCode(plane);
  // Junk identity only (mlat / unknown) — treat like untyped mil transports.
  const rawDesc = (plane.desc || '').trim();
  const desc = isJunkAircraftIdentityToken(rawDesc) ? '' : rawDesc;
  if (!normalizedType && !desc && !hasMeaningfulAircraftModel(plane)) {
    if (normalizeCallsign(callsign).startsWith('USAF')) return true;
    if (isMilitaryCallsign(callsign) && !isBoringMilitaryCallsign(callsign)) {
      return false;
    }
    if (plane.mil === true || plane.dbFlags === 1 || isMilitaryCallsign(callsign)) {
      return true;
    }
  }

  // Boring airliner types (A332, B738, …) win over MRTT/MMF overrides — an A330
  // MRTT is still a normal transport, not an interesting military sighting.
  if (matchesBoringAircraftTypeOrDesc(normalizedType, desc)) {
    return true;
  }

  if (shouldSkipBoringMilitaryFilter(plane)) {
    return false;
  }

  if (!desc) {
    if (normalizedType) {
      return false;
    }
    // Untyped USAF tracks are almost always VIP/cargo, not airshow fighters.
    if (normalizeCallsign(callsign).startsWith('USAF')) {
      return true;
    }
    // Interesting callsigns (RRR, GAF, RCH, BAF, …) without type/desc still warrant alerts.
    // Only MMF/JOKER are filtered above via isBoringMilitaryCallsign.
    if (isMilitaryCallsign(callsign) && !isBoringMilitaryCallsign(callsign)) {
      return false;
    }
    // mil/dbFlags without type/desc is usually a boring transport.
    if (plane.mil === true || plane.dbFlags === 1) {
      return true;
    }
    if (isMilitaryCallsign(callsign)) {
      return true;
    }
    return false;
  }

  const descUpper = desc.toUpperCase();
  const hasMilitarySignal =
    plane.mil === true || plane.dbFlags === 1 || isMilitaryCallsign(callsign);

  if (
    hasMilitarySignal &&
    !INTERESTING_MIL_DESC_PATTERN.test(descUpper)
  ) {
    if (!normalizedType) {
      if (normalizeCallsign(callsign).startsWith('USAF')) {
        return true;
      }
      if (isMilitaryCallsign(callsign) && !isBoringMilitaryCallsign(callsign)) {
        return false;
      }
      return true;
    }
    // Typed tracks (EUFI, TOR, …) are not boring just because desc is operator-only.
  }

  return false;
}

export function looksMilitary(plane: AdsBPlane): boolean {
  // Check mil flag OR dbFlags (dbFlags: 1 indicates military aircraft in database)
  // Reject if NEITHER flag indicates military
  if (!(plane.mil === true || plane.dbFlags === 1)) {
    return false;
  }

  return !isBoringMilitaryAircraft(plane);
}

/**
 * Checks if a callsign matches known military prefixes
 */
export function isMilitaryCallsign(callsign?: string): boolean {
  if (!callsign) {
    return false;
  }

  const normalized = normalizeCallsign(callsign);

  return MIL_CALLSIGN_PREFIXES.some((prefix) =>
    normalized.startsWith(prefix.replace(/[^A-Z0-9]/gi, '').toUpperCase())
  );
}

export function isBoringMilitaryCallsign(callsign?: string): boolean {
  if (!callsign) {
    return false;
  }

  const normalized = normalizeCallsign(callsign);

  return BORING_MIL_CALLSIGN_PREFIXES.some((prefix) =>
    normalized.startsWith(prefix.replace(/[^A-Z0-9]/gi, '').toUpperCase())
  );
}

/**
 * Checks if an operator name contains military keywords
 */
export function isMilitaryOperator(operatorName?: string): boolean {
  if (!operatorName) {
    return false;
  }

  const lowerName = operatorName.toLowerCase();

  return MIL_OPERATOR_KEYWORDS.some((keyword) => lowerName.includes(keyword));
}
