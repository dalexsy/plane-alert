import { AIRCRAFT_TYPE_NAMES_PART_01 } from './chunks/a/part-01';
import { AIRCRAFT_TYPE_NAMES_PART_02 } from './chunks/a/part-02';
import { AIRCRAFT_TYPE_NAMES_PART_03 } from './chunks/b/part-03';
import { AIRCRAFT_TYPE_NAMES_PART_04 } from './chunks/b/part-04';
import { AIRCRAFT_TYPE_NAMES_PART_05 } from './chunks/c/part-05';
import { AIRCRAFT_TYPE_NAMES_PART_06 } from './chunks/c/part-06';
import { AIRCRAFT_TYPE_NAMES_PART_07 } from './chunks/d/part-07';
import { AIRCRAFT_TYPE_NAMES_PART_08 } from './chunks/d/part-08';
import { AIRCRAFT_TYPE_NAMES_PART_09 } from './chunks/e/part-09';
import { AIRCRAFT_TYPE_NAMES_PART_10 } from './chunks/e/part-10';
import type { AircraftTypeName } from './types';

export type { AircraftTypeName } from './types';

export const AIRCRAFT_TYPE_NAMES = [
  ...AIRCRAFT_TYPE_NAMES_PART_01,
  ...AIRCRAFT_TYPE_NAMES_PART_02,
  ...AIRCRAFT_TYPE_NAMES_PART_03,
  ...AIRCRAFT_TYPE_NAMES_PART_04,
  ...AIRCRAFT_TYPE_NAMES_PART_05,
  ...AIRCRAFT_TYPE_NAMES_PART_06,
  ...AIRCRAFT_TYPE_NAMES_PART_07,
  ...AIRCRAFT_TYPE_NAMES_PART_08,
  ...AIRCRAFT_TYPE_NAMES_PART_09,
  ...AIRCRAFT_TYPE_NAMES_PART_10,
] as const satisfies readonly AircraftTypeName[];

const AIRCRAFT_TYPE_MAP = new Map<string, string>(
  AIRCRAFT_TYPE_NAMES.map((type) => [type.code.toUpperCase(), type.name]),
);

/** Convert ICAO aircraft type designator to readable model name. */
export function getAircraftTypeName(icaoCode: string): string {
  if (!icaoCode) return '';
  const upperCode = icaoCode.trim().toUpperCase();
  return AIRCRAFT_TYPE_MAP.get(upperCode) || icaoCode;
}