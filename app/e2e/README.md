# Local simulator checks (development fixtures only)

Run on a dedicated iOS simulator already opened via `npx @expo/agent-cli dev --ios --detach --wait-ready`. Complete the welcome screen manually on first launch (tap the visible Continue button). The validated target was Expo Go on iOS 26.4, 402 × 874 points, Vietnamese language. These flows do not log in, submit, use paid services, or share any content.

```sh
# From app/. Use the device ID printed by the Expo CLI, never a different user's simulator.
maestro --device <device-id> test e2e/bible-tab.yaml
npx @expo/agent-cli navigate '/bible/gio-an/3' --ios
maestro --device <device-id> test e2e/bible-verse-note.yaml
```

The second flow verifies opening a sample verse's action sheet and local note editor, not editing or restoring a real user's note. It is not a full release, accessibility, or native-device gate.

### 31 Dec second checkpoint
On the dedicated Expo Go simulator, navigate to the listed paths using the SDK-compatible agent CLI. Use a disposable development simulator with synthetic fixtures; never run a destructive test against a real user's data.

- `/settings/reminders`: verify daily reminder initially off, native permission prompt (if undetermined), on state, restart persistence, tap the time label independently of the switch, then turn it off. Verified on iOS; lock-screen delivery/tap and Android remain open.
- `/settings/data`: select Export Notes, confirm the native share sheet identifies a JSON file; dismiss without sharing. Then select Delete All and cancel; export remains available. Verified on iOS. Actual delete/reset is covered by the repository integration test.
- `/hours/2026-12-30/compline`: use sample date, verify dark appearance and part counter. Tap Next, then reopen the route and verify part 2 resumes. This flow passed after a cold start of the current bundle.

### Guide V5-B (iOS Expo Go fixture)
Use a fresh development session, Vietnamese language, default reader size, and a dedicated iPhone 16e simulator. These flows only touch synthetic local fixture preferences. Start from a tab or initial welcome, never on a real user's device.

```sh
maestro --device <device-id> test e2e/guide-default.yaml
# Run next in the same session (guide-default has raised the size to max):
maestro --device <device-id> test e2e/guide-max-size.yaml
maestro --device <device-id> test e2e/guide-dismiss.yaml
```

For a fresh session with accessibility-large Dynamic Type, use Simulator Settings or `xcrun simctl ui <dedicated-device-id> content_size accessibility-large`, enable dark appearance, then run `e2e/guide-large.yaml`. Restore original simulator settings afterward. Last step must leave the underlying Church tab and Map action visible. Capture the settled stage, not a transitioning screen. Expected: readable glass, no clipped CTA, ring only reflects actual steps; large text compact guidance leaves the real target reachable. These are development fixture UI tests, not native iOS or Android release verification.

For worktrees with shared `node_modules`, the separately tracked SQLite lazy-loader fix (#8) is a prerequisite for testing persisted preferences. Guide V5-B was rerun on the same iPhone 16e with the temporary two-file fix, including maximum-size decrease/increase and both Reduce Motion and Reduce Transparency. Use the accessibility labels for font buttons; fixed coordinates depend on sheet height and system settings. Confirm the highlight outline is fully inside the segmented control and both system settings are restored after testing.
