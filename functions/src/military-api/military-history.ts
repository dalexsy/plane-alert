import { JsonDocumentStore } from '../json-document-store';
import { createSaveMilitarySightingHandler } from '../services/military/military-history-save.handler';
import { createGetMilitaryHistoryHandler } from '../services/military/military-history-fetch.handler';

export type { MilitaryHistorySighting } from '../military-history.types';

export function createMilitaryHistoryFunctions(db: JsonDocumentStore) {
  return {
    saveMilitarySighting: createSaveMilitarySightingHandler(db),
    getMilitaryHistory: createGetMilitaryHistoryHandler(db),
  };
}
