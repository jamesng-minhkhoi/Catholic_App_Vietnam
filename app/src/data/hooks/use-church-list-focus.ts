import { useState } from 'react';

function readerFocused(focused: boolean, reader: boolean | null) { return focused && reader === true; }
function useDirectListRequest(requested: boolean, setPreferList: (value: boolean) => void) {
  const [previous, setPrevious] = useState(requested);
  if (previous !== requested) {
    setPrevious(requested);
    if (requested) setPreferList(true);
  }
}
function defaultList(reader: boolean | null, requested: boolean) { return reader === true || requested; }
function allowsMap(canMap: boolean, preferList: boolean, reader: boolean | null) { return canMap && !preferList && reader !== true; }

/** A screen reader transition must never unexpectedly switch the person back to map mode. */
export function useAccessibleMapPreference(focused: boolean, canMap: boolean, reader: boolean | null, requestedList = false) {
  const [preferList, setPreferList] = useState(defaultList(reader, requestedList));
  useDirectListRequest(requestedList, setPreferList);
  const [lastReader, setLastReader] = useState(reader);
  if (lastReader !== reader) {
    setLastReader(reader);
    if (reader === true) setPreferList(true);
  }
  const showMap = allowsMap(canMap, preferList, reader);
  const [lastMap, setLastMap] = useState(showMap);
  const [focusHeading, setFocusHeading] = useState(false);
  if (lastMap !== showMap) {
    setLastMap(showMap);
    setFocusHeading(readerFocused(focused, reader) && !showMap);
  }
  const [lastFocus, setLastFocus] = useState(focused);
  if (lastFocus !== focused) {
    setLastFocus(focused);
    if (!focused) setFocusHeading(false);
  }
  return { showMap, setPreferList, focusHeading: readerFocused(focused, reader) && focusHeading };
}

/** Restore the previously activated result on navigation back, if it is still rendered. */
export function useChurchReturnFocus(focused: boolean, reader: boolean | null) {
  const [previous, setPrevious] = useState(focused);
  const [chosen, setChosen] = useState<string>();
  const [returnId, setReturnId] = useState<string>();
  if (previous !== focused) {
    setPrevious(focused);
    setReturnId(focused && reader === true ? chosen : undefined);
  }
  return { returnId: reader === true ? returnId : undefined, remember: setChosen };
}
