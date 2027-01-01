import { useWelcome } from '@/data/hooks/use-welcome';
import { useWords } from '@/i18n/use-words';
import { WelcomeDemo } from '@/components/welcome-demo';
import { WelcomeFrame } from '@/primitives/welcome-frame';

export default function Welcome() {
  const { page, language, failed, skipWelcome, submit } = useWelcome();
  const words = useWords(language);
  const { e1 } = words;
  const titles = [e1.calendar, e1.reader, e1.churches];
  const bodies = [e1.calendarBody, e1.readerBody, e1.churchesBody];
  return (
    <WelcomeFrame page={page} title={titles[page]} body={bodies[page]} sample={e1.sample}
      skipLabel={e1.skipWelcome} onSkip={skipWelcome} onNext={submit}
      next={page === 2 ? e1.start : e1.continue} error={failed && page === 2 ? e1.saveError : undefined}>
      <WelcomeDemo key={page} page={page} words={words} />
    </WelcomeFrame>
  );
}
