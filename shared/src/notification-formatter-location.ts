const NOTIFICATION_PART_SEP = ' · ';
export { NOTIFICATION_PART_SEP };

export function isCoordinateLikeLocation(value: string | null | undefined): boolean {
  if (!value) return false;
  const c = value.trim();
  if (!c) return false;
  if (/^-?\d{1,3}\.\d{2,}\s*[,/\s]\s*-?\d{1,3}\.\d{2,}$/.test(c)) return true;
  if (/^-?\d{1,3}\.\d+,\s*-?\d{1,3}\.\d+$/.test(c)) return true;
  const upper = c.toUpperCase().replace(/\s+/g, '');
  if (/^\d{4}[NS]\d{5}[EW]$/.test(upper)) return true;
  if (/^[NS]\d{4,6}[EW]\d{4,6}$/.test(upper)) return true;
  if (/^\d{2,4}[NS]\/\d{3,5}[EW]$/.test(upper)) return true;
  if (/\d{1,3}\s*°/.test(c) && /[NS]/i.test(c) && /[EW]/i.test(c)) return true;
  if (/\blat(itude)?\b/i.test(c) && /\blon(gitude)?\b/i.test(c)) return true;
  return false;
}

export function humanReadableLocation(
  value: string | null | undefined,
): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  if (isCoordinateLikeLocation(trimmed)) return undefined;
  return trimmed;
}

export function getArrowForDirection(direction: string): string {
  const dir = direction.toUpperCase();
  const arrows: { [key: string]: string } = {
    N: '↑',
    NE: '↗',
    E: '→',
    SE: '↘',
    S: '↓',
    SW: '↙',
    W: '←',
    NW: '↖',
  };
  return arrows[dir] || '';
}

export function joinNotificationParts(parts: Array<string | undefined | null>): string {
  return parts
    .map((p) => p?.trim())
    .filter((p): p is string => Boolean(p))
    .join(NOTIFICATION_PART_SEP);
}