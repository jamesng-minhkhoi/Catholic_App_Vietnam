import { AppText } from '@/primitives/app-text';
import { GlassSurface, type GlassSurfaceVariant } from '@/primitives/glass-surface';
import { GrabHandle, type GrabHandleVariant } from '@/primitives/grab-handle';
import { Group } from '@/primitives/group';
import { Photo } from '@/primitives/photo';
import { SectionHeading } from '@/primitives/section-heading';
import { Sheet } from '@/primitives/sheet';
import { Stack } from '@/primitives/stack';
import { vi } from '@/i18n/vi';
import { useTheme } from '@/theme/use-theme';

import { Box } from '../box';
import { heroPhoto } from '../images';

const glassVariants: readonly GlassSurfaceVariant[] = ['tabBar', 'mapCard', 'panel', 'shortSheet'];
const handleVariants: readonly GrabHandleVariant[] = ['calendar', 'sheet', 'glass'];

function GroupSample() {
  return (
    <Group variant="page">
      <Stack padY="s12" gap="s4">
        <AppText type="body">{vi.settings.title}</AppText>
        <AppText type="small" tone="textQuiet">{vi.settings.footer('0.1.0')}</AppText>
      </Stack>
    </Group>
  );
}

function SolidSheetSample() {
  const theme = useTheme();
  return (
    <Box style={{ borderRadius: theme.radius.sheet, overflow: 'hidden', backgroundColor: theme.color.group }}>
      <Sheet size="tall" material="solid" handleLabel={vi.common.close}>
        <Stack padY="s12" gap="s4">
          <AppText type="section">{vi.settings.title}</AppText>
          <AppText type="small" tone="textQuiet">{vi.settings.pageColor}</AppText>
        </Stack>
      </Sheet>
    </Box>
  );
}

function GlassSheetSample() {
  const theme = useTheme();
  return (
    <Box
      style={{
        height: theme.edge.tabBar.height + theme.size.feastCard,
        borderRadius: theme.radius.photo,
        overflow: 'hidden',
      }}
    >
      <Photo source={heroPhoto} label={vi.tabs.today} />
      <Box style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
        <Sheet size="short" material="glass" handleLabel={vi.common.close}>
          <Stack padY="s8" gap="s4">
            <AppText type="section" tone="textOnGlass">{vi.churchSearch.title}</AppText>
            <AppText type="small" tone="textQuietOnGlass">{vi.churches.searchPlaceholderShort}</AppText>
          </Stack>
        </Sheet>
      </Box>
    </Box>
  );
}

function GlassVariantsSample() {
  const theme = useTheme();
  return (
    <Box
      style={{
        height: theme.size.feastCard * 2,
        borderRadius: theme.radius.photo,
        overflow: 'hidden',
      }}
    >
      <Photo source={heroPhoto} label={vi.tabs.today} />
      <Box
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          padding: theme.space.s12,
          gap: theme.gap.item,
          justifyContent: 'center',
        }}
      >
        {glassVariants.map((variant) => (
          <GlassSurface key={variant} variant={variant}>
            <Stack pad="s12" gap="s2">
              <AppText type="label" tone="textOnGlass">{variant}</AppText>
            </Stack>
          </GlassSurface>
        ))}
      </Box>
    </Box>
  );
}

function HandleSamples() {
  return (
    <Stack direction="row" justify="space-around" align="center">
      {handleVariants.map((variant) => (
        <Stack key={variant} gap="s4" align="center">
          <GrabHandle
            variant={variant}
            label={variant === 'calendar' ? vi.calendar.foldCalendar : undefined}
            onPress={variant === 'calendar' ? () => {} : undefined}
          />
          <AppText type="small" tone="textQuiet">{variant}</AppText>
        </Stack>
      ))}
    </Stack>
  );
}

export function SurfacesSection() {
  return (
    <Stack gap="s20">
      <SectionHeading title="Surfaces" />
      <GroupSample />
      <SolidSheetSample />
      <GlassSheetSample />
      <GlassVariantsSample />
      <HandleSamples />
    </Stack>
  );
}
