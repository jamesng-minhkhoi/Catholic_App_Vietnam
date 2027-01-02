// Exact module + export identities from DESIGN.md / COMPONENTS.md (not name patterns).
const GLASS = 'src/primitives/glass-surface#GlassSurface';
const GLASS_EXPORTS = new Set([
  'src/components/read-aloud-player#ReadAloudPlayer',
  'src/components/verse-actions#VerseActions',
  'src/components/map-card#MapCard',
  'src/primitives/guide-panel#GuidePanel',
]);
const TOP_BAR = 'src/components/top-bar#TopBar';
// COMPONENTS.md FloatingMapButton: approved dark pill on light list (T4/T4S).
// Consumed only through PageFrame.floatingTabAction; no name or token-based exemption.
const MAP_PILL = 'src/components/floating-map-button#FloatingMapButton';
const SLOT_EXCEPTIONS = new Map([
  ['src/primitives/page-frame#PageFrame:photoBar', new Set([TOP_BAR])],
  ['src/primitives/page-frame#PageFrame:floatingTabAction', new Set([MAP_PILL])],
  ['src/primitives/scroll-list#ScrollList:fixedBar', new Set([TOP_BAR])],
  ['src/components/night-prayer-footer#NightPrayerFooter:readAloudPlayer', new Set()],
]);
const FLOATING_SLOT = /^(?:floating(?:TabAction|Footer|Panel|Overlay|Bar|Surface|Action|Content))$/;
const TRANSPARENT_WRAPPERS = new Set([
  'react-native#View', 'react-native-reanimated#View',
  'src/primitives/stack#Stack', 'src/primitives/parts/box#Box',
  'src/theme/use-theme#ThemeScope',
]);
const NATIVE_CONTROLS = new Set(['react-native#Switch', 'react-native#Slider', 'react-native#TextInput', 'react-native#Modal', 'src/primitives/sheet#Sheet',
  '@react-native-community/datetimepicker#default', 'expo-router#Stack', 'expo-router/unstable-native-tabs#NativeTabs']);
const DECORATIVE = new Set(['react-native#Image', 'react-native#Text', 'expo-image#Image', 'expo-linear-gradient#LinearGradient',
  'src/primitives/icon#Icon', 'src/primitives/app-text#AppText', 'src/primitives/soft-edge#SoftEdge',
  'src/primitives/fact-chip#FactChip', 'src/primitives/spinner#Spinner', 'src/primitives/progress-bar#ProgressBar',
  'src/primitives/today-mark#TodayMark', 'src/primitives/parts/guide-tab-cue#GuideTabCue']);
module.exports = { GLASS, GLASS_EXPORTS, SLOT_EXCEPTIONS, FLOATING_SLOT, TRANSPARENT_WRAPPERS, NATIVE_CONTROLS, DECORATIVE };
