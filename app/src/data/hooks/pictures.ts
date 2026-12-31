const churchField = 'seasons/giang-sinh-standin';
const motherAndChild = 'feasts/me-thien-chua-wide.webp';

export function heroFocal(asset?: string | null) {
  return asset === churchField ? 'churchField' as const : undefined;
}

export function welcomeFocal(asset?: string | null) {
  return asset === churchField ? 'welcomeField' as const : undefined;
}

export function dayFocal(asset?: string | null) {
  return asset === motherAndChild ? 'motherAndChild' as const : undefined;
}

const pictures = new Map<string, number>([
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
