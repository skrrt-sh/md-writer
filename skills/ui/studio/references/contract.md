# The studio contract

What any studio must do, whatever it is built in. `assets/studio.js` is the web build of this
contract; build the same thing natively when the UI is not a web page.

## Model

- **Variants**: `id`, `label`, one-line `note`. One is `picked`; it is what the app shows outside
  the studio.
- **States**: data scenarios (`id`, `label`, `note`) the variants render against. Sample data is
  seeded, so the same state always shows the same data.
- **Options**: `choice` (values with labels), `toggle`, or `range` (`min`, `max`, `step`, `unit`).
  Each has a default, an optional one-letter `key`, and an optional `when` that greys it out.
- **View**: theme, device width (desktop, tablet 834, phone 390; on a phone app, the size class or
  Dynamic Type size instead), zoom, and a `mount` counter that bumps on switch and replay.

## Behaviour

- Off by default and absent from release builds. Turned on by a link or launch flag that carries
  the full state, so a link or a run reproduces the exact view.
- Outside the studio, the screen shows the picked variant with default options on real data.
- Switching the variant re-mounts it so entrances replay. Changing an option re-renders in place.
- Collapses to a pill in the bottom-right corner showing the current variant; expands to a panel
  of at most 340 points wide. On a phone, the panel is a sheet at most 70% of the screen tall.
- Panel order: title and question, theme, device and zoom, then Variant, State, and Options. A
  block with one choice is hidden.
- Keys where a keyboard exists: `1`–`9`, `[` `]`, `D`, `T`, `M`, `-` `=`, `R`, `I`, plus option
  keys. Ignored while a text field has focus.
- The chrome has one fixed look in every product, so it never reads as part of the design. It
  sits above the app and never takes its fonts, colours, or tokens.

## Native builds

- **SwiftUI**: an `#if DEBUG` overlay aligned `.bottomTrailing` on the root view, with
  `.ultraThinMaterial` and a `RoundedRectangle(cornerRadius:style: .continuous)`. State is an
  `@Observable` class in the environment, read from launch arguments or a `yourapp://studio?…`
  link and saved to `UserDefaults`. Variants are a `switch` over the id, keyed with `.id(mount)`.
  Theme via `.preferredColorScheme`, size via `.dynamicTypeSize`.
- **Jetpack Compose**: the overlay lives in the `debug` source set, so release builds can't see
  it. State in a `ViewModel`, read from intent extras or a deep link. Variants keyed with
  `key(mount) { }`.
- **Flutter**: an overlay entry added only when `kDebugMode`, state in a `ChangeNotifier`, read
  from `--dart-define` or a deep link.
- **React Native**: a `__DEV__`-only absolutely positioned view; state from a deep link via
  `Linking`.

Check a native studio the same way as the web one: launch each variant and state through its
link or flag, take simulator screenshots in both themes, and look at them.
