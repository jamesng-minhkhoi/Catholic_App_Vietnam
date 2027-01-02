const churchField = 'seasons/giang-sinh-standin';
const motherAndChild = 'feasts/me-thien-chua-wide.webp';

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

// Approved C4 crop assets; the source parish identities are unchanged.
const churchArchPictures = new Map<string, number>([
  ['places/church-hcm-tan-dinh', require('../../../assets/photos/approved-c4/tandinh-arch.jpg')],
  ['places/church-hcm-cho-dui', require('../../../assets/photos/approved-c4/chodui-arch.jpg')],
  ['places/church-hcm-cho-quan', require('../../../assets/photos/approved-c4/choquan-arch.jpg')],
  ['places/church-hcm-duc-ba', require('../../../assets/photos/approved-c4/ducba-arch.jpg')],
]);
export function churchArchPicture(asset?: string | null) {
  return asset ? churchArchPictures.get(asset) : undefined;
}

// Native map photo pins use the same approved real photo aperture and stone frame.
const churchPins = new Map<string, { photo: number; chosenPhoto: number }>([
  ['places/church-hcm-tan-dinh', { photo: require('../../../assets/photos/approved-c4/tandinh-pin.png'), chosenPhoto: require('../../../assets/photos/approved-c4/tandinh-chosen.png') }],
  ['places/church-hcm-cho-dui', { photo: require('../../../assets/photos/approved-c4/chodui-pin.png'), chosenPhoto: require('../../../assets/photos/approved-c4/chodui-chosen.png') }],
  ['places/church-hcm-cho-quan', { photo: require('../../../assets/photos/approved-c4/choquan-pin.png'), chosenPhoto: require('../../../assets/photos/approved-c4/choquan-chosen.png') }],
  ['places/church-hcm-duc-ba', { photo: require('../../../assets/photos/approved-c4/ducba-pin.png'), chosenPhoto: require('../../../assets/photos/approved-c4/ducba-chosen.png') }],
  ['places/church-hcm-da-minh', { photo: require('../../../assets/photos/approved-c4/bachuong-pin.png'), chosenPhoto: require('../../../assets/photos/approved-c4/bachuong-chosen.png') }],
]);
export function churchMapPin(asset?: string | null) { return asset ? churchPins.get(asset) : undefined; }
