import type { SourceItem } from '../contracts/sources';

type ReadAloudRights = Pick<SourceItem, 'id' | 'sample' | 'rightsCleared' | 'readAloudAllowed' | 'group'>;
type ReadAloudRequest = { textAvailable: boolean; sourceId: string; source: ReadAloudRights | null; textIsSample: boolean };

/** Production always denies missing, wrong-source, sample, or unlicensed material. */
export function canReadAloud({ textAvailable, sourceId, source, textIsSample }: ReadAloudRequest): boolean {
  return textAvailable === true && textIsSample === false && source?.id === sourceId &&
    source.group === 'content' && source.sample === false && source.rightsCleared === true && source.readAloudAllowed === true;
}

function isKnownFixture(source: ReadAloudRights | null, sourceId: string) {
  return source?.sample === true && source.id === sourceId && source.group === 'content' &&
    ['source-bible-sample', 'source-lectionary-sample', 'source-prayers-sample'].includes(sourceId);
}

/** Audible neutral fixtures only in dev or explicitly marked internal beta AND explicit preview switch. Never a license bypass. */
export function canReadAloudDevelopmentFixture(request: ReadAloudRequest, previewEnabled: boolean, betaFixtureBuild = false): boolean {
  const { source, sourceId, textAvailable, textIsSample } = request;
  return (__DEV__ || betaFixtureBuild === true) && previewEnabled === true &&
    textAvailable === true && textIsSample === true && isKnownFixture(source, sourceId);
}
