/**
 * ICAO aircraft type code to readable model name mapping (sharded).
 * Regenerate chunks via fleet data tooling — do not grow a single monolith file.
 */

export interface AircraftTypeName {
  code: string;
  name: string;
}