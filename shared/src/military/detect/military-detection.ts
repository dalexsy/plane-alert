/** Military aircraft detection and classification logic */

import type { AdsBPlane } from '../../types';
import { BORING_AIRCRAFT_TYPES } from '../data/military-boring-types';
import {
  BORING_MIL_CALLSIGN_PREFIXES,
  MIL_CALLSIGN_PREFIXES,
  MIL_OPERATOR_KEYWORDS,
} from '../data/military-callsign-data';
import {
  INTERESTING_BORING_OVERRIDE_DESC,
  INTERESTING_MIL_DESC_PATTERN,
} from '../data/military-detection-patterns';
import {
  hasMeaningfulAircraftModel,
  isJunkAircraftIdentityToken,
  isLikelyHelicopter,
} from './military-helicopter';
import {
  getNormalizedTypeCode,
  matchesBoringAircraftTypeOrDesc,
} from './military-detection-boring-match';
import {
  isBoringMilitaryCallsign,
  isMilitaryCallsign,
  normalizeCallsign,
} from './military-callsign-check';

export { BORING_AIRCRAFT_TYPES } from '../data/military-boring-types';
export {
  BORING_MIL_CALLSIGN_PREFIXES,
  MIL_CALLSIGN_PREFIXES,
  MIL_OPERATOR_KEYWORDS,
} from '../data/military-callsign-data';
export {
  isBoringMilitaryCallsign,
  isMilitaryCallsign,
  isMilitaryOperator,
  normalizeCallsign,
} from './military-callsign-check';

export function shouldSkipBoringMilitaryFilter(plane: AdsBPlane): boolean {
  const desc = (plane.desc || '').toUpperCase();
  return INTERESTING_BORING_OVERRIDE_DESC.test(desc);
}

export function isBoringMilitaryAircraft(plane: AdsBPlane): boolean {
  const callsign = plane.flight || plane.callsign;
  if (isBoringMilitaryCallsign(callsign)) {
    return true;
  }

  if (isLikelyHelicopter(plane) && !hasMeaningfulAircraftModel(plane)) {
    return true;
  }

  const normalizedType = getNormalizedTypeCode(plane);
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
    if (normalizeCallsign(callsign).startsWith('USAF')) {
      return true;
    }
    if (isMilitaryCallsign(callsign) && !isBoringMilitaryCallsign(callsign)) {
      return false;
    }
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
  }

  return false;
}

export function looksMilitary(plane: AdsBPlane): boolean {
  if (!(plane.mil === true || plane.dbFlags === 1)) {
    return false;
  }

  return !isBoringMilitaryAircraft(plane);
}