import { router } from 'expo-router';
import { Row } from '@/components/row';
import { TopBar } from '@/components/top-bar';
import { useSupport } from '@/data/hooks/use-support';
import { useWords } from '@/i18n/use-words';
import { AppText } from '@/primitives/app-text';
import { Button } from '@/primitives/button';
import { Group } from '@/primitives/group';
import { PageFrame } from '@/primitives/page-frame';
import { ScrollList } from '@/primitives/scroll-list';
import { Stack } from '@/primitives/stack';

export default function SupportScreen() {
  const { common, support } = useWords();
  const { status, products, selected, select, enabled, submit } = useSupport();
  const back = () => router.canGoBack() ? router.back() : router.replace('/more');
  return <PageFrame>
    <TopBar insetByParent backLabel={common.back} onBack={back} />
    <ScrollList variant="reading" bottomInset="none" data={[support.title]} renderItem={title => <Stack gap="s20">
      <AppText type="title" role="header">{title}</AppText>
      <AppText type="body">{support.body}</AppText>
      <AppText type="label" tone="textQuiet" role="alert">{support[status]}</AppText>
      {selected && <Group>
        {products.map((product, index) => <Row key={product.id} variant="choice" label={product.displayPrice}
          chosen={selected.id === product.id} disabled={!enabled} divider={index < products.length - 1}
          onPress={() => select(index)} />)}
      </Group>}
      <Stack gap="s8">
        {selected && <Button variant="main" label={support.pay(selected.displayPrice)} disabled={!enabled} onPress={submit} />}
        <AppText type="label" tone="textQuiet">{support.caption}</AppText>
      </Stack>
    </Stack>} />
  </PageFrame>;
}
