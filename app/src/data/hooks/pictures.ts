const churchField = 'seasons/giang-sinh-standin';
const motherAndChild = 'feasts/me-thien-chua-wide.webp';

export function heroFocal(asset?: string | null) {
  return asset === churchField ? 'churchField' as const : undefined;
}

export function dayFocal(asset?: string | null) {
  return asset === motherAndChild ? 'motherAndChild' as const : undefined;
}

const pictures = new Map<string, number>([
  ['places/church-hcm-tan-dinh', require('../../../assets/photos/church-hcm-tan-dinh.jpg')],
  ['places/church-hcm-cho-dui', require('../../../assets/photos/church-hcm-cho-dui.jpg')],
  ['places/church-hcm-cho-quan', require('../../../assets/photos/church-hcm-cho-quan.jpg')],
  ['places/church-hcm-da-minh', require('../../../assets/photos/church-hcm-da-minh.jpg')],
  ['places/church-hcm-duc-ba', require('../../../assets/photos/church-hcm-duc-ba.jpg')],
  ['places/church-standin', require('../../../assets/photos/church-standin.webp')],
  ['feasts/me-thien-chua-square.webp', require('../../../assets/photos/feast-mary-square.webp')],
  ['places/night-light-standin', require('../../../assets/photos/night-light-standin.webp')],
  [churchField, require('../../../assets/photos/hero.jpg')],
  ['feasts/giang-sinh-square.webp', require('../../../assets/photos/thumb-nativity.jpg')],
  [motherAndChild, require('../../../assets/photos/feast-mary.jpg')],
  ['feasts/hien-linh-wide.webp', require('../../../assets/photos/feast-epiphany.jpg')],
]);

export function picture(asset?: string | null) {
  return asset ? pictures.get(asset) : undefined;
}
