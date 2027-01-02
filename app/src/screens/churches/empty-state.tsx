import { Empty } from '@/components/empty';
import { Spinner } from '@/primitives/spinner';
import type { useChurchDirectoryView } from '@/data/hooks/use-church-directory-view';
import { emptyStateProps } from '@/data/hooks/use-church-directory-props';
import { useWords } from '@/i18n/use-words';

type EmptyStateProps = {
  readonly view: ReturnType<typeof useChurchDirectoryView>;
};

export function EmptyState({ view }: EmptyStateProps) {
  const { common, churches } = useWords();
  if (view.locating) return <Spinner />;
  if (view.state.locationDenied) return null;
  const info = emptyStateProps(view.droppable, view.state.filter, view.dioceses, churches, common.notFound);
  return (
    <Empty icon="church" layout="centered" actionVariant="second" title={info.title} detail={info.detail} actionLabel={info.actionLabel}
      onAction={() => info.droppable ? view.removeChip(info.droppable) : view.clearAll()} />
  );
}
