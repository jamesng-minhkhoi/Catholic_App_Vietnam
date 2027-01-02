/** Private local-only church visit. No user, location, analytics or remote identity. */
export type JournalVisit = {
  readonly id: string;
  readonly churchId: string;
  readonly visitedOn: string;
  readonly note?: string;
  /** Relative internal path; never a URI or external asset identifier. */
  readonly photoFile?: string;
  readonly createdAt: string;
  readonly updatedAt: string;
};

/** Full edit; null explicitly removes note/photo, never silently retain or drop. */
export type JournalVisitDraft = {
  readonly id: string;
  readonly churchId: string;
  readonly visitedOn: string;
  readonly note: string | null;
  readonly photoFile: string | null;
};
