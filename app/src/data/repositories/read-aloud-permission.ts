import type { SourceItem } from '../contracts/sources';

type ReadAloudRights = Pick<SourceItem, 'id' | 'sample' | 'rightsCleared' | 'readAloudAllowed' | 'group'>;
type ReadAloudRequest = { textAvailable: boolean; sourceId: string; source: ReadAloudRights | null; textIsSample: boolean };

/** Production always denies missing, wrong-source, sample, or unlicensed material. */
export function canReadAloud({ textAvailable, sourceId, source, textIsSample }: ReadAloudRequest): boolean {
  return textAvailable === true && textIsSample === false && source?.id === sourceId &&
    source.group === 'content' && source.sample === false && source.rightsCleared === true && source.readAloudAllowed === true;
}

/** Audible test fixtures only, behind a dev build AND explicit preview switch. Never a license bypass. */
export function canReadAloudDevelopmentFixture(request: ReadAloudRequest, previewEnabled: boolean): boolean {
  const { source, sourceId, textAvailable, textIsSample } = request;
  return __DEV__ && previewEnabled === true && textAvailable === true && textIsSample === true &&
    source?.sample === true && source.id === sourceId && source.group === 'content' && sourceId === 'source-bible-sample';
}
