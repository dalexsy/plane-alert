import {
  BORING_MIL_CALLSIGN_PREFIXES,
  MIL_CALLSIGN_PREFIXES,
  MIL_OPERATOR_KEYWORDS,
} from '../data/military-callsign-data';

export function normalizeCallsign(value?: string | null): string {
  if (!value) {
    return '';
  }
  return value.replace(/[^A-Z0-9]/gi, '').toUpperCase();
}

export function isMilitaryCallsign(callsign?: string): boolean {
  if (!callsign) {
    return false;
  }

  const normalized = normalizeCallsign(callsign);

  return MIL_CALLSIGN_PREFIXES.some((prefix) =>
    normalized.startsWith(prefix.replace(/[^A-Z0-9]/gi, '').toUpperCase()),
  );
}

export function isBoringMilitaryCallsign(callsign?: string): boolean {
  if (!callsign) {
    return false;
  }

  const normalized = normalizeCallsign(callsign);

  return BORING_MIL_CALLSIGN_PREFIXES.some((prefix) =>
    normalized.startsWith(prefix.replace(/[^A-Z0-9]/gi, '').toUpperCase()),
  );
}

export function isMilitaryOperator(operatorName?: string): boolean {
  if (!operatorName) {
    return false;
  }

  const lowerName = operatorName.toLowerCase();

  return MIL_OPERATOR_KEYWORDS.some((keyword) => lowerName.includes(keyword));
}