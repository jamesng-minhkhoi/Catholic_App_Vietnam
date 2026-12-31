# Stage 1 shared components, batch 7

## Checks

- PASS `npx tsc --noEmit`
- PASS `npx jest src/components src/primitives` with 123 tests in 47 suites
- FAIL `npx eslint src/components src/primitives` with two errors and no warnings. The `contract/no-raw-values` rule accepts `tone="red"` but rejects the same token for Box backgrounds in day-cell.tsx:38 and hour-row.tsx:42. Both backgrounds need the red token. The rule and configuration were left unchanged.
- NOT_RUN device, VoiceOver, and visual comparison against a running app. Reviewed Main, T2, S1, S5, S22 and T3 locally. No app launch or network access.

## Changes and limits

- PhotoFill covers the frame and leaves the backdrop after failure. FeastCard uses a 310-point width and a 150-point minimum height so large text can grow. PhotoHeader gives the photo its own spoken label, draws both gradients and keeps words and child actions separate. WhiteSheet overlaps the photo with rounded top corners. The photo part handles overlap and minimum height because Box lacks those layout props.
- DayCell, HeroContinueRow and MonthBreak use static boxes. TimelineRow and HourRow stretch the shared connector with padding confined to the content. Set first on the first hour to hide the incoming segment and last on the final hour to hide the outgoing segment.
- ChipRow scrolls only with fade. Tests cover the right edge, failed images, the header source, child presses, a tall rail, inline verse styling and automatic main-first stacking at 200%.
- VerseSpans uses native inline text with Unicode superscript digits. Highlights cover words and chosen text is underlined. The drop cap sits beside the paragraph. Lines do not wrap underneath it.
- Separate native accessibility targets behind the paragraph expose verse text as the label, number as the value and marked state as the system selected trait. Their focus areas divide the paragraph equally and may differ from the rendered line positions. Verify swipe order, spoken state, touch exploration, superscript glyphs and 200% wrapping on iOS.
- MonthGrid keeps the first-week fold and handle callback. Dragging and animated folding are not built.
