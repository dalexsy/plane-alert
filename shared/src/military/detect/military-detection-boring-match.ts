import type { AdsBPlane } from '../../types';
import { getAircraftTypeName } from '../../aircraft-type-names';
import { BORING_AIRCRAFT_TYPES } from '../data/military-boring-types';
import { BORING_MIL_DESC_PATTERN } from '../data/military-detection-patterns';
import { isJunkAircraftIdentityToken } from './military-helicopter';

export function getNormalizedTypeCode(plane: AdsBPlane): string {
  const raw = (plane.t || plane.type || '').toUpperCase().replace(/[-\s]/g, '');
  if (!raw || isJunkAircraftIdentityToken(raw)) return '';
  return raw;
}

export function matchesBoringAircraftTypeOrDesc(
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