import { useEffect, useRef, useState } from 'react';
import { onBack } from '../../services/back';
import { usePreferences, defaults } from './use-preferences';
import { useToday } from './use-today';
import { useDay } from './use-day';
import { toIsoDate } from '../../logic/date';
import { picture, welcomeFocal } from './pictures';

export function useWelcome() {
  const { update, failed } = usePreferences();
  const [language, choose] = useState(defaults.language);
  const [textStep, resize] = useState(defaults.textStep);
  const day = useDay(toIsoDate(useToday()));
  const busy = useRef(false);
  async function finish(skip: boolean) {
    if (busy.current) return;
    busy.current = true;
    const settings = skip ? defaults : { language, textStep };
    await update({ ...settings, welcomeSeen: true }, skip);
    busy.current = false;
  }
  const skipWelcome = () => finish(true);
  useEffect(() => onBack(skipWelcome));
  return { skipWelcome, submit: () => finish(false), failed, textStep, resize, language, choose,
    photo: picture(day.data?.heroAsset), focal: welcomeFocal(day.data?.heroAsset) };
}
