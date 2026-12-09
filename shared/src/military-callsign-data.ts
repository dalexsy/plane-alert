/** Military callsign / operator tables. */
/**
 * Military callsign prefixes used by air forces worldwide
 */
export const MIL_CALLSIGN_PREFIXES = [
  'AEB',
  'AII',
  'AM',
  'AMX',
  'ARMY',
  'BAF',
  'BAH',
  'BKK',
  'BLK',
  'CNV',
  'CTM',
  'EAG',
  'FAG',
  'FAF',
  'FNY',
  'GAF',
  'HAF',
  'KAF',
  'LAGR',
  'LNX',
  'MAF',
  'MAM',
  'MMF',
  'MFG',
  'NAF',
  'NAVY',
  'PAT',
  'QID',
  'RCH',
  'RFF',
  'RRR',
  'SEN',
  'SPAR',
  'T.2',
  'TUAF',
  'USAF',
  'USCG',
  'VEN',
  'VV',
  'WCO',
];

/**
 * Callsign prefixes that should never notify. Everything else (RCH, PAT, SPAR,
 * CTM, MAM, CNV, GAF, …) is judged by type/desc — those fleets carry models we want.
 */
export const BORING_MIL_CALLSIGN_PREFIXES = [
  'MMF', // NATO Multinational MRTT Fleet (A330 tankers)
  'JOKER', // Helicopter callsigns — rarely over Berlin
];

/**
 * Military operator keywords (for operator name matching)
 */
export const MIL_OPERATOR_KEYWORDS = [
  'air force',
  'luchtmacht',
  'armée',
  "armée de l'air",
  'navy',
  'marine',
  'heer',
  'luftwaffe',
  'armée de terre',
  'army',
  'military',
  'marines',
  'gov',
  'government',
];
