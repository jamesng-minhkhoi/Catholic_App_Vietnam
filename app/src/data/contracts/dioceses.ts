export type DioceseKind = 'national' | 'archdiocese' | 'diocese';

export type Diocese = {
  readonly id: string;
  readonly sample: true;
  readonly nameVi: string;
  readonly nameEn: string;
  readonly subtitleVi: string;
  readonly kind: DioceseKind;
  readonly isDefault: boolean;
  readonly searchAliases: readonly string[];
  readonly sourceId: string;
};

export type DiocesesData = {
  readonly schema: 'dioceses.v1';
  readonly sample: true;
  readonly note: string;
  readonly items: readonly Diocese[];
};
