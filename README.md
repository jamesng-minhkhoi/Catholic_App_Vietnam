# Ngày Mới — Vietnamese Catholic calendar (development)

An independent, Vietnamese-first mobile app for the liturgical calendar, daily readings, Bible, prayers, and parish lookup. This repository is an active work in progress, **not a released or production-ready application**. It is not affiliated with any diocese or content rights holder.

## Run locally

The app uses Expo SDK 58 and React Native. From `app/`, use a supported Node version and install the committed dependency lockfile with `npm ci`. Follow `app/AGENTS.md` for Expo commands, then run the local development client (`npx @expo/agent-cli dev --ios` or `--android`). No production account or paid EAS build is required for the JavaScript development preview.

```sh
cd app
npm ci
npm run typecheck
npm test -- --runInBand
npm run check
```

The full `check` command is intentionally a strict gate: the current checkpoint still has recorded failures. Do not disable, relax, or bypass the checks to make a pull request green. See [implementation status](STATUS.md).

## Design and contribution

- `DESIGN.md` and `design/` contain the approved design contract and editable reference boards; use these rather than the superseded design proposals in the original handoff folder.
- `app/CONTRACT.md` defines layer boundaries, design tokens, shared primitives, and localization requirements.
- [Contributing](CONTRIBUTING.md) explains how to submit focused pull requests and verify them.
- `app/src/data/sample/` is synthetic **development data**. The Bible/lectionary/prayer excerpts are filler, parish coordinates and Mass times are sample values, and some photos are stand-ins. Do not publish these as verified church information or a licensed Bible edition. Rights clearance, source validation, and real-device verification are release blockers.
- Artwork, font and third-party dependencies retain their own licensing terms. `design/assets/credits.json` and `design/ASSETS.md` track provenance and outstanding permissions. No blanket permission to redistribute licensed liturgical texts or photos is implied.
