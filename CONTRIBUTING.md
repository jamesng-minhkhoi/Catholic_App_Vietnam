# Contributing

1. Start from the current main branch; create a small feature branch for one user journey.
2. Read `DESIGN.md`, `design/SCREENS.md`, `app/AGENTS.md`, `app/CONTRACT.md`, and `STATUS.md` before changing code. The active design was approved on December 31, 2026. Do not revive the old initial mockups.
3. Keep routes thin and reuse the existing primitives/components and tokens. Place data contracts and hooks in the data layer, not in screens. All interface strings belong in both Vietnamese and English dictionaries.
4. Add focused unit or component tests; run typecheck, lint, architecture, duplication, localization and Jest gates. For UI, include actual device screenshot/recording, build/OS, and small/large text and dark mode evidence.
5. PR description: explain the user outcome, source evidence, tests, known limits, and whether a native rebuild is needed. Leave unverified claims as unknown. Do not modify the design contract or weaken quality gates without an explicit owner decision.
6. Never commit credentials, app signing material, an actual person's notes, real location logs, private reports, or unlicensed Bible/lectionary content. Use the sample fixtures for tests. Do not publish or submit an app build without owner approval.

The current repository is provided for collaboration during development; see the source-specific licenses and provenance files. Public visibility does not establish rights to third-party content.
