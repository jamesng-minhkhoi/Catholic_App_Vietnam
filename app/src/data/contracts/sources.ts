export type SourceGroup = 'content' | 'media_and_type';

export type SourceItem = {
  readonly id: string;
  readonly sample: boolean;
  readonly group: SourceGroup;
  readonly titleVi: string;
  readonly referenceLabelVi?: string;
  readonly editionVi: string;
  readonly rightsholderVi: string;
  readonly rightsStatusVi: string;
  readonly rightsCleared: boolean;
  readonly copyAllowed: boolean;
  /** Read-aloud permission is distinct from text distribution and copy permission. */
  readonly readAloudAllowed: boolean;
  readonly lastChecked: string;
  readonly lastCheckedLabelVi: string;
  readonly statementVi: string;
  readonly url: string | null;
};

export type SourcesData = {
  readonly schema: 'sources.v1';
  readonly sample: boolean;
  readonly independenceNoticeVi: string;
  readonly note: string;
  readonly items: readonly SourceItem[];
};
