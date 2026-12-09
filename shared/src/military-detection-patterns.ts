/** Tankers, MRTTs, and similar types share ICAO codes with commercial airliners. */
export const INTERESTING_BORING_OVERRIDE_DESC =
  /KC-?30|MRTT|TANKER|REFUEL|AWACS|SENTRY|E-3|E-6|MARITIME PATROL|P-8|POSEIDON/i;

export const BORING_MIL_DESC_PATTERN =
  /\b(?:C|UC|TC)-12\b|\bHURON\b|\bT-1A?\s*JAYHAWK\b|\bT-6[AB]?\b|TEXAN\s*(?:II|T\.?\s*1\b)|\bT-3[78]\b|\bTALON\b|\bMC-12|\bC-21\b|\bC-37|\bC-40|\bUC-35|\bC-26\b|\bU-28\b|METROLINER|CN-?235|\bC295\b|\bKING\s*AIR\b|\bSUPER\s*KING\s*AIR\b|\bCITATION\b|\bGULFSTREAM\b|\bLEAR\s*JET\b|\bLEARJET\b|\bPC-12\b|\bPC-21\b|\bPC-9\b|\bCARAVAN\b/i;

export const INTERESTING_MIL_DESC_PATTERN =
  /\bF-?\d{2}\b|\bF\d{2}\b|\bE-?\d{1,2}\b|\bH?C-?\s*130J?\b|\bC-?\s*17\b|\bC-?\s*5\b|\bB-?\d{1,2}\b|\bA-?10\b|\bKC-?\d{2,3}\b|\bP-?\d\b|\bCH-?\d{2}\b|\bUH-?\d{2}\b|\bAH-?\d{2}\b|HERCULES|GLOBEMASTER|CHINOOK|APACHE|BLACK\s*HAWK|TYPHOON|TORNADO|RAFALE|GRIPEN|HORNET|EAGLE|RAPTOR|LIGHTNING|THUNDERBOLT|POSEIDON|STRATOFORT|ORION|AWACS|SENTRY|MRTT|TANKER|REFUEL|COMBAT\s*KING/i;