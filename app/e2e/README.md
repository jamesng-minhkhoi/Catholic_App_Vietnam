# Local simulator checks (development fixtures only)

Run on a dedicated iOS simulator already opened via `npx @expo/agent-cli dev --ios --detach --wait-ready`. Complete the welcome screen manually on first launch (tap the visible Continue button). The validated target was Expo Go on iOS 26.4, 402 × 874 points, Vietnamese language. These flows do not log in, submit, use paid services, or share any content.

```sh
# From app/. Use the device ID printed by the Expo CLI, never a different user's simulator.
maestro --device <device-id> test e2e/bible-tab.yaml
npx @expo/agent-cli navigate '/bible/gio-an/3' --ios
maestro --device <device-id> test e2e/bible-verse-note.yaml
```

The second flow verifies opening a sample verse's action sheet and local note editor, not editing or restoring a real user's note. It is not a full release, accessibility, or native-device gate.
