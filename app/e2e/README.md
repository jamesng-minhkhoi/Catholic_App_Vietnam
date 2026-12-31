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

### SQLite lazy-bundle regression

On a dedicated Expo Go iOS simulator, use a worktree whose `node_modules` resolves to the primary checkout. Cold-launch the app, complete welcome (not Skip), then open today's sample reading and the real text-size sheet. Increase text size and confirm there is no save error. Terminate and reopen the same app/experience, confirm welcome does not reappear and the larger reader text persists. The Metro log should show `src/services/sqlite-storage.ts` as a project-local lazy bundle; the native module is still `expo-sqlite/kv-store`. A release device and Android require separate verification. No production or user data is used.
