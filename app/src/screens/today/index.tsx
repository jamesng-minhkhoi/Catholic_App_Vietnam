import { useEffect, useReducer } from 'react';
import { router, useIsFocused, useNavigation } from 'expo-router';
import { useWords } from '@/i18n/use-words';
import { useBetaFixtureBuild } from '@/data/hooks/use-app-version';
import { useDaily, todayFeastPhoto } from '@/data/hooks/use-daily';
import { PhotoHeader } from '@/components/photo-header';
import { WhiteSheet } from '@/components/white-sheet';
import { StatTile } from '@/components/stat-tile';
import { SavedNotice } from '@/components/saved-notice';
import { Row } from '@/components/row';
import { Stack } from '@/primitives/stack';
import { AppText } from '@/primitives/app-text';
import { PageFrame } from '@/primitives/page-frame';
import { ScrollList } from '@/primitives/scroll-list';
import { Button } from '@/primitives/button';
import { Spinner } from '@/primitives/spinner';
import { GuideCoach, useGuideFlow, useGuideTabFocus } from '@/primitives/guide-coach';
import { GuideHighlight } from '@/primitives/guide-highlight';

function useTabReset() {
  const navigation = useNavigation<{ addListener(event: 'tabPress', listener: () => void): () => void }>();
  const focused = useIsFocused();
  const [revision, reset] = useReducer(value => !value, false);
  useEffect(() => {
    if (focused) return navigation.addListener('tabPress', reset);
  }, [focused, navigation]);
  return { revision, focused };
}

export default function TodayScreen() {
  const { revision, focused } = useTabReset();
  useGuideTabFocus('/', focused);
  const betaFixture = useBetaFixtureBuild();
  const { today, common, sources, guide } = useWords();
  const flow = useGuideFlow();
  const { day, civil, photo, iso, meta, church, mass, feast, offline, savedOn, failed, loading, refreshing, refresh } = useDaily();
  if (!day?.titleVi) return (
    <PageFrame>
      {loading ? <Spinner /> : (
        <Stack gap="item">
          <AppText type="body">{today.noData}</AppText>
          <Row label={sources.title} onPress={() => router.push('/sources')} />
        </Stack>
      )}
    </PageFrame>
  );
  const openChurch = () => church
    ? router.push({ pathname: '/church/[id]', params: { id: church.churchId } })
    : router.navigate('/churches');
  const dateLabel = common.timelineAria(civil.weekday, civil.day, civil.month, false);
  const massLabel = mass.status === 'missing' || mass.status === 'error' ? common.noMassTime : today.nearestMass;
  const massCaption = mass.data?.time ? [massLabel, mass.data.time].join(', ') : church ? massLabel : today.findMass;
  return (
    <PageFrame variant="edgeToEdge" lightStatus={focused}>
      <ScrollList key={String(revision)} variant="photo" data={[day]} refreshing={refreshing} onRefresh={refresh}
        renderItem={(_, __, scrollOffset) => (
          <>
            <PhotoHeader variant="hero" scrollOffset={scrollOffset} label={dateLabel} source={photo} title={day.titleVi ?? undefined}
              subtitle={dateLabel} meta={meta} />
            <WhiteSheet hero>
              <Stack gap="s20">
                {betaFixture && <SavedNotice title={today.betaFixtureNotice} />}
                <GuideHighlight step={1}><Button variant="main" fullWidth label={common.read}
                  onPress={() => { flow.complete('read'); router.push({ pathname: '/readings/[date]', params: { date: iso } }); }} /></GuideHighlight>
                <Stack gap="item">
                  {feast ? <StatTile value={common.shortDate(feast.dayOfMonth, feast.month)} label={feast.nameVi}
                    spokenLabel={feast.nameVi + ', ' + common.shortDate(feast.dayOfMonth, feast.month)}
                    editorial={{ source: todayFeastPhoto(feast.wideAsset), mass: massCaption, onMass: openChurch }}
                    onPress={() => router.push({ pathname: '/day/[date]', params: { date: feast.date } })} /> :
                    <StatTile value={mass.data?.time} highlight label={church ? massLabel : today.findMass} onPress={openChurch} />}
                  {failed && <SavedNotice title={today.updateError} />}
                  {offline && <SavedNotice title={today.offlineReadable}
                    detail={savedOn ? today.usingSaved(savedOn.day, savedOn.month) : undefined} />}
                </Stack>
              </Stack>
            </WhiteSheet>
          </>
        )} />
      <GuideCoach scene="today" words={guide} doneLabel={common.done} />
    </PageFrame>
  );
}
