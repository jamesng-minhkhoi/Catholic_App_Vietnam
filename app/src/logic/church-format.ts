import { foldVietnamese } from './search';

const HCM_FULL = 'thanh pho ho chi minh';
const WARD_PREFIX = /^(phường|xã|đặc khu)\s+/i;

export function hasRealCoords(coords: { readonly lat: number; readonly lng: number; readonly sample: boolean }): boolean {
  return !coords.sample && Number.isFinite(coords.lat) && Number.isFinite(coords.lng) &&
    Math.abs(coords.lat) <= 90 && Math.abs(coords.lng) <= 180;
}

export function isHcmProvince(province: string): boolean {
  return foldVietnamese(province) === HCM_FULL;
}

export function shortProvinceForRow(province: string, hcmRowLabel: string): string {
  if (isHcmProvince(province)) return hcmRowLabel;
  return province.replace(/^Thành phố\s+/i, '');
}

export function shortProvinceForChip(province: string, hcmChipLabel: string, hcmRowLabel: string): string {
  if (isHcmProvince(province)) return hcmChipLabel;
  return shortProvinceForRow(province, hcmRowLabel);
}

/** Sort key for Vietnamese province lists: ignores Thành phố / TP. / Tỉnh prefixes. */
export function provinceSortKey(province: string): string {
  return province.replace(/^(Thành phố|TP\.|Tỉnh)\s+/i, '').trim();
}

/** Prepend Phường/Xã/Đặc khu only when the ward or address itself explicitly names it, never doubled. */
export function formatWard(wardVi: string, addressVi: string): string {
  const ward = wardVi.trim();
  if (!ward || WARD_PREFIX.test(ward)) return ward;
  const escaped = ward.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = new RegExp(`(?:^|[,\\s])(phường|xã|đặc khu)\\s+${escaped}(?:$|[,\\s])`, 'i').exec(addressVi);
  if (!match) return ward;
  const raw = match[1].toLowerCase();
  if (raw === 'phường') return `Phường ${ward}`;
  if (raw === 'xã') return `Xã ${ward}`;
  return `Đặc khu ${ward}`;
}

export function formatCardMeta(ward: string, distanceLabel: string | null): string {
  return distanceLabel ? `${ward}, ${distanceLabel}` : ward;
}
