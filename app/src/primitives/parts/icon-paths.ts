export type IconPaint = 'current' | 'cutout' | 'none';

type IconStroke = {
  fill?: IconPaint;
  stroke?: IconPaint;
  strokeWidth?: string;
};

export type IconShape =
  | ({ kind: 'path'; d: string } & IconStroke)
  | ({ kind: 'circle'; cx: string; cy: string; r: string; dash?: string } & IconStroke)
  | ({ kind: 'rect'; x: string; y: string; width: string; height: string; rx?: string } & IconStroke)
  | ({ kind: 'ellipse'; cx: string; cy: string; rx: string; ry: string } & IconStroke);

export const iconShapes = {
  speaker: [{ kind: 'path', d: 'M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6M18.6 6.5a7.4 7.4 0 0 1 0 11' }],
  pause: [{ kind: 'path', d: 'M9 5v14M15 5v14', strokeWidth: '3' }],
  play: [{ kind: 'path', d: 'M8 5l12 7-12 7z', fill: 'current' }],
  stop: [{ kind: 'rect', x: '7', y: '7', width: '10', height: '10', rx: '1.5' }],

  moon: [{ kind: 'path', d: 'M20 14.2A8.4 8.4 0 1 1 9.8 4a6.8 6.8 0 0 0 10.2 10.2z' }],
  'chevron-left': [{ kind: 'path', d: 'M15 5.3l-4.3 4.3a3.4 3.4 0 0 0 0 4.8l4.3 4.3' }],
  prayer: [{ kind: 'rect', x: '8', y: '10.5', width: '8', height: '10.5', rx: '2.5' }, { kind: 'path', d: 'M12 2.5c1.7 1.8 2.2 2.8 2.2 3.7a2.2 2.2 0 0 1-4.4 0c0-.9.5-1.9 2.2-3.7z' }],
  'bookmark-solid': [{ kind: 'path', d: 'M8.7 3.5h6.6A2.7 2.7 0 0 1 18 6.2v12.6a1.3 1.3 0 0 1-2.06 1.06l-3-2.16a1.6 1.6 0 0 0-1.88 0l-3 2.16A1.3 1.3 0 0 1 6 18.8V6.2A2.7 2.7 0 0 1 8.7 3.5z', fill: 'current' }],
  'tab-bible-solid': [{ kind: 'path', d: 'M8 3.5h9a2.5 2.5 0 0 1 2.5 2.5v14.5H7.5A3 3 0 0 1 4.5 17.5V7A3.5 3.5 0 0 1 8 3.5z', fill: 'current' }, { kind: 'path', d: 'M12 7v6.4M9.7 9.3h4.6', stroke: 'cutout' }, { kind: 'path', d: 'M5 17.3h14', stroke: 'cutout' }],
  bookmark: [{ kind: 'path', d: 'M8.7 3.5h6.6A2.7 2.7 0 0 1 18 6.2v12.6a1.3 1.3 0 0 1-2.06 1.06l-3-2.16a1.6 1.6 0 0 0-1.88 0l-3 2.16A1.3 1.3 0 0 1 6 18.8V6.2A2.7 2.7 0 0 1 8.7 3.5z' }],
  'more-actions': [{ kind: 'path', d: 'M5.5 12h.01M12 12h.01M18.5 12h.01', strokeWidth: '3' }],
  globe: [{ kind: 'circle', cx: '12', cy: '12', r: '8.5' }, { kind: 'path', d: 'M3.8 12h16.4' }, { kind: 'path', d: 'M12 3.5c2.5 2.5 3.7 5.3 3.7 8.5s-1.2 6-3.7 8.5c-2.5-2.5-3.7-5.3-3.7-8.5S9.5 6 12 3.5z' }],
  'tab-today': [{ kind: 'path', d: 'M4 11.3 10.5 5.1a2.2 2.2 0 0 1 3 0L20 11.3V17.5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z', fill: 'none' }, { kind: 'path', d: 'M9.3 16h5.4', stroke: 'current' }],
  undo: [{ kind: 'path', d: 'M8.2 4.8 5 8a1.4 1.4 0 0 0 0 2l3.2 3.2' }, { kind: 'path', d: 'M5 9h9.2a5.3 5.3 0 0 1 0 10.6H9.5' }],
  share: [{ kind: 'path', d: 'M12 14.5V3.8M8 7.3l4-3.8 4 3.8' }, { kind: 'path', d: 'M8 10.5H7.5a2.8 2.8 0 0 0-2.8 2.8v4.4a2.8 2.8 0 0 0 2.8 2.8h9a2.8 2.8 0 0 0 2.8-2.8v-4.4a2.8 2.8 0 0 0-2.8-2.8H16' }],
  'tab-more-solid': [{ kind: 'rect', x: '3.8', y: '3.8', width: '6.8', height: '6.8', rx: '2.4', fill: 'current' }, { kind: 'rect', x: '3.8', y: '13.4', width: '6.8', height: '6.8', rx: '2.4', fill: 'current' }, { kind: 'rect', x: '13.4', y: '3.8', width: '6.8', height: '6.8', rx: '2.4', fill: 'current' }, { kind: 'rect', x: '13.4', y: '13.4', width: '6.8', height: '6.8', rx: '2.4', fill: 'current' }],
  'tab-churches': [{ kind: 'path', d: 'M12 1.8v5M10.2 3.5h3.6' }, { kind: 'path', d: 'M4.5 13.9a2.5 2.5 0 0 1 1-2L12 7l6.5 4.9a2.5 2.5 0 0 1 1 2V18a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 18z', fill: 'none' }, { kind: 'path', d: 'M12 15.3v4.6', stroke: 'current', strokeWidth: '3.2' }],
  'tab-calendar-solid': [{ kind: 'rect', x: '3.5', y: '3.8', width: '17', height: '16.7', rx: '4.6', fill: 'none' }, { kind: 'path', d: 'M3.5 9.2v-.8a4.6 4.6 0 0 1 4.6-4.6h7.8a4.6 4.6 0 0 1 4.6 4.6v.8z', fill: 'current' }],
  phone: [{ kind: 'path', d: 'M7.8 3.8H6.2a2.5 2.5 0 0 0-2.5 2.7c.7 7.2 6.6 13.1 13.8 13.8a2.5 2.5 0 0 0 2.7-2.5v-1.6a2 2 0 0 0-1.4-1.9l-2.3-.7a2 2 0 0 0-2 .5l-.7.7a12 12 0 0 1-4.6-4.6l.7-.7a2 2 0 0 0 .5-2l-.7-2.3a2 2 0 0 0-1.9-1.4z' }],
  clock: [{ kind: 'circle', cx: '12', cy: '12', r: '8.6' }, { kind: 'path', d: 'M12 7.4V12l3 2' }],
  'tab-calendar': [{ kind: 'rect', x: '3.5', y: '3.8', width: '17', height: '16.7', rx: '4.6', fill: 'none' }, { kind: 'path', d: 'M4 8.7h16' }],
  sun: [{ kind: 'circle', cx: '12', cy: '12', r: '4' }, { kind: 'path', d: 'M12 2.8v1.7M12 19.5v1.7M2.8 12h1.7M19.5 12h1.7M5.5 5.5l1.2 1.2M17.3 17.3l1.2 1.2M18.5 5.5l-1.2 1.2M6.7 17.3l-1.2 1.2' }],
  trash: [{ kind: 'path', d: 'M4.5 6.5h15' }, { kind: 'path', d: 'M9 6.2v-.7a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v.7' }, { kind: 'path', d: 'M6.3 6.5l.75 11.3a2.9 2.9 0 0 0 2.9 2.7h4.1a2.9 2.9 0 0 0 2.9-2.7l.75-11.3' }, { kind: 'path', d: 'M10.2 11v5M13.8 11v5' }],
  feedback: [{ kind: 'path', d: 'M7 4.5h10A3.5 3.5 0 0 1 20.5 8v5.5A3.5 3.5 0 0 1 17 17h-4.5L8 20.5V17H7a3.5 3.5 0 0 1-3.5-3.5V8A3.5 3.5 0 0 1 7 4.5z' }],
  copy: [{ kind: 'rect', x: '8.5', y: '8.5', width: '11.5', height: '11.5', rx: '3' }, { kind: 'path', d: 'M5.5 15.5A2.5 2.5 0 0 1 4 13.2V7a3 3 0 0 1 3-3h6.2a2.5 2.5 0 0 1 2.3 1.5' }],
  close: [{ kind: 'path', d: 'M6 6l12 12M18 6L6 18' }],
  directions: [{ kind: 'path', d: 'M18.3 4.2 5 9.7a1.3 1.3 0 0 0 .1 2.45l5.2 1.55 1.55 5.2a1.3 1.3 0 0 0 2.45.1l5.5-13.3a1.15 1.15 0 0 0-1.5-1.5z' }],
  info: [{ kind: 'circle', cx: '12', cy: '12', r: '8.6' }, { kind: 'path', d: 'M12 11.3v4.8M12 7.7v.1' }],
  news: [{ kind: 'rect', x: '3.8', y: '4.8', width: '16.4', height: '14.4', rx: '3.6' }, { kind: 'path', d: 'M8 9.6h8M8 14.3h4.5' }],
  'text-size': [{ kind: 'path', d: 'M3 18.5 7.1 8.3a.97.97 0 0 1 1.8 0L13 18.5' }, { kind: 'path', d: 'M4.5 15h7' }, { kind: 'path', d: 'M15 18.5l2.55-6.2a.7.7 0 0 1 1.3 0l2.55 6.2' }, { kind: 'path', d: 'M15.9 16.3h4.6' }],
  check: [{ kind: 'path', d: 'M5 12.6l3.4 3.4a1.5 1.5 0 0 0 2.15 0L19 7.5' }],
  'done-solid': [{ kind: 'circle', cx: '12', cy: '12', r: '8.6', fill: 'current' }, { kind: 'path', d: 'M8.3 12.2l2.5 2.5 4.9-5.1', stroke: 'cutout' }],
  bell: [{ kind: 'path', d: 'M12 3.5a5.8 5.8 0 0 1 5.8 5.8c0 3.3.7 4.9 1.5 6a1.3 1.3 0 0 1-1.05 2.05H5.75A1.3 1.3 0 0 1 4.7 15.3c.8-1.1 1.5-2.7 1.5-6A5.8 5.8 0 0 1 12 3.5z' }, { kind: 'path', d: 'M10 20.5a2.6 2.6 0 0 0 4 0' }],
  rosary: [{ kind: 'circle', cx: '12', cy: '8.7', r: '6.2', dash: '0.01 4.87', strokeWidth: '2.9' }, { kind: 'path', d: 'M12 16.3v5.8M9.9 18.2h4.2' }],
  saint: [{ kind: 'ellipse', cx: '12', cy: '3.7', rx: '4', ry: '1.5' }, { kind: 'circle', cx: '12', cy: '10.6', r: '3.2' }, { kind: 'path', d: 'M5.2 20.8a6.8 6.8 0 0 1 13.6 0' }],
  'no-internet': [{ kind: 'path', d: 'M3.8 9.9a11.8 11.8 0 0 1 3-2.2M11.6 6.5a11.8 11.8 0 0 1 8.6 3.4M8 14.2a5.8 5.8 0 0 1 2.5-1.5M12 18.5v.1M5.5 4.5l13 15' }],
  'book-open': [{ kind: 'path', d: 'M12 6.5C10 5 7.5 4.5 4 4.5V18c3.5 0 6 .5 8 2 2-1.5 4.5-2 8-2V4.5c-3.5 0-6 .5-8 2zM12 6.5V20' }],
  pin: [{ kind: 'path', d: 'M12 21.2c-3.8-3.9-6.8-7-6.8-10.7a6.8 6.8 0 0 1 13.6 0c0 3.7-3 6.8-6.8 10.7z' }, { kind: 'circle', cx: '12', cy: '10.4', r: '2.3' }],
  note: [{ kind: 'path', d: 'M12.5 4.5H7a3 3 0 0 0-3 3V17a3 3 0 0 0 3 3h9.5a3 3 0 0 0 3-3v-5.5' }, { kind: 'path', d: 'M10 14l.6-2.7 7.3-7.3a1.45 1.45 0 0 1 2.05 2.05l-7.3 7.3z' }],
  download: [{ kind: 'path', d: 'M12 3.8v10.7' }, { kind: 'path', d: 'M7.8 10.8l2.95 2.95a1.77 1.77 0 0 0 2.5 0l2.95-2.95' }, { kind: 'path', d: 'M4.5 16.5v.7a3 3 0 0 0 3 3h9a3 3 0 0 0 3-3v-.7' }],
  settings: [{ kind: 'path', d: 'M4 8h8.5M19 8h1M4 16h1.5M11.5 16H20' }, { kind: 'circle', cx: '15.8', cy: '8', r: '2.8' }, { kind: 'circle', cx: '8.5', cy: '16', r: '2.8' }],
  'tab-churches-solid': [{ kind: 'path', d: 'M12 1.8v5M10.2 3.5h3.6' }, { kind: 'path', d: 'M4.5 13.9a2.5 2.5 0 0 1 1-2L12 7l6.5 4.9a2.5 2.5 0 0 1 1 2V18a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 18z', fill: 'current' }, { kind: 'path', d: 'M12 15.3v4.6', stroke: 'cutout', strokeWidth: '3.2' }],
  'chevron-right': [{ kind: 'path', d: 'M9 5.3l4.3 4.3a3.4 3.4 0 0 1 0 4.8L9 18.7' }],
  'open-link': [{ kind: 'path', d: 'M13.8 4.2h4a2 2 0 0 1 2 2v4' }, { kind: 'path', d: 'M19.3 4.7 11.5 12.5' }, { kind: 'path', d: 'M10 5.2H7.2a3 3 0 0 0-3 3v8.6a3 3 0 0 0 3 3h8.6a3 3 0 0 0 3-3V14' }],
  verified: [{ kind: 'circle', cx: '12', cy: '12', r: '8.6' }, { kind: 'path', d: 'M8.3 12.2l2.5 2.5 4.9-5.1' }],
  map: [{ kind: 'path', d: 'M9 4.2 5 5.9A2.4 2.4 0 0 0 3.5 8.1v9.6a1.6 1.6 0 0 0 2.2 1.5L9 17.8l6 2.2 4-1.7a2.4 2.4 0 0 0 1.5-2.2V6.5A1.6 1.6 0 0 0 18.3 5L15 6.4zM9 4.2v13.6M15 6.4V20' }],
  'tab-more': [{ kind: 'rect', x: '3.8', y: '3.8', width: '6.8', height: '6.8', rx: '2.4', fill: 'none' }, { kind: 'rect', x: '3.8', y: '13.4', width: '6.8', height: '6.8', rx: '2.4', fill: 'none' }, { kind: 'rect', x: '13.4', y: '3.8', width: '6.8', height: '6.8', rx: '2.4', fill: 'none' }, { kind: 'rect', x: '13.4', y: '13.4', width: '6.8', height: '6.8', rx: '2.4', fill: 'none' }],
  church: [{ kind: 'path', d: 'M12 1.8v5M10.2 3.5h3.6' }, { kind: 'path', d: 'M4.5 13.9a2.5 2.5 0 0 1 1-2l5-3.8a2.5 2.5 0 0 1 3 0l5 3.8a2.5 2.5 0 0 1 1 2V18a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 18z' }, { kind: 'path', d: 'M12 15.8v4.5' }],
  circle: [{ kind: 'circle', cx: '12', cy: '12', r: '8.6' }],
  highlight: [{ kind: 'path', d: 'M9.2 14.8l-1.7-1.7a1.5 1.5 0 0 1 0-2.1l6.3-6.3a2 2 0 0 1 2.8 0l2.7 2.7a2 2 0 0 1 0 2.8L13 16.5a1.5 1.5 0 0 1-2.1 0zM8.8 14.5 5.5 17.8h4.5l1.3-1.3M4.5 21h15' }],
  'tab-today-solid': [{ kind: 'path', d: 'M4 11.3 10.5 5.1a2.2 2.2 0 0 1 3 0L20 11.3V17.5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z', fill: 'current' }, { kind: 'path', d: 'M9.3 16h5.4', stroke: 'cutout' }],
  list: [{ kind: 'path', d: 'M9 6.2h11M9 12h11M9 17.8h11' }, { kind: 'path', d: 'M4.5 6.2h.01M4.5 12h.01M4.5 17.8h.01', strokeWidth: '2.8' }],
  'tab-bible': [{ kind: 'path', d: 'M8 3.5h9a2.5 2.5 0 0 1 2.5 2.5v14.5H7.5A3 3 0 0 1 4.5 17.5V7A3.5 3.5 0 0 1 8 3.5z', fill: 'none' }, { kind: 'path', d: 'M12 7v6.4M9.7 9.3h4.6', stroke: 'current' }, { kind: 'path', d: 'M5 17.3h14', stroke: 'current' }],
  filter: [{ kind: 'path', d: 'M4 7h16M7 12h10M10 17h4' }],
  search: [{ kind: 'circle', cx: '10.8', cy: '10.8', r: '6.8' }, { kind: 'path', d: 'M16 16l4.2 4.2' }],
} as const satisfies Record<string, readonly IconShape[]>;

export type IconName = keyof typeof iconShapes;

export const iconNames = Object.keys(iconShapes) as IconName[];

export const solidIconNames = new Set<IconName>([
  'bookmark-solid',
  'tab-bible-solid',
  'tab-more-solid',
  'tab-calendar-solid',
  'tab-churches-solid',
  'tab-today-solid',
  'done-solid',
]);

export const lightGlyphIcons = new Set<IconName>([
  'chevron-left',
  'chevron-right',
  'close',
  'check',
  'done-solid',
]);

export const chasuble = {
  garment: 'M9.2 3.4C6.7 4.4 4.7 6.6 3.5 9.8c-.8 2.1-1.2 4-1.3 5.7a2.3 2.3 0 0 0 1.3 2.2c2.5 1.5 5.3 2.7 8.5 2.7s6-1.2 8.5-2.7a2.3 2.3 0 0 0 1.3-2.2c-.1-1.7-.5-3.6-1.3-5.7C19.3 6.6 17.3 4.4 14.8 3.4 14.3 4.8 13.3 5.6 12 5.6S9.7 4.8 9.2 3.4z',
  band: 'M5.9 6.3L12 13L18.1 6.3M12 13V20.2',
};
