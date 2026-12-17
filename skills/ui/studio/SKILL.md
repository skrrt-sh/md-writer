---
name: studio
description: Build several designs of one screen or component and a studio panel in the page's bottom-right corner to compare them live, switching variant, data state, theme, device, zoom, and design options, then promote the pick. Use when the user wants to see options, variants, alternatives, or "show me a few versions", describes the options themselves, or asks for a picker, playground, or studio.
---

# Studio

Build the variants and the studio that drives them. The studio is a frosted panel pinned to the
bottom-right corner. It collapses to a pill and puts every choice in the URL, so a link
reproduces a view.

## 1. Brief

- Restate the brief in one line, plus the one question the variants answer, such as "Which home
  screen makes the balance and the next action obvious at a glance?". The question shows at the
  top of the panel.
- One screen or component per studio. For a whole flow, pick the screen that decides the most and
  offer the rest as follow-up rounds.

## 2. Variants: given or proposed

- **The user described the options.** Build exactly one variant per described option, named and
  noted in their words. Don't merge, drop, or add options; put your own idea last, marked as yours,
  only if theirs leave an obvious gap.
- **The user asked for options without describing them.** Propose 3 (up to 5 when asked or the
  space is wide). Each sits on its own named axis: layout, density, hierarchy, personality,
  interaction model, or motion. Two variants that differ only in colour or copy are one variant:
  replace one. Name them by direction ("Quiet", "Card stack"), never "Option A".
- Every variant fully works with realistic content and real interactions: no lorem ipsum, no dead
  buttons. Each meets the same craft bar as shipped work.
- A variant's `note` says in one line what it tries, so the user can judge without asking.

## 3. Options and states

- **Options** are knobs that apply across variants: choices, toggles, and ranges. Use them for
  questions the user will want to tune rather than pick, such as radius, density, accent, card
  material, or a feature that may or may not ship. Drive design knobs through CSS custom
  properties so a change repaints without re-mounting. Give frequent ones a `key`; give
  variant-specific ones a `when`.
- **States** are the data scenarios each variant must survive: normal, busy, empty, loading,
  error, plus any the product has (new user, hidden balance). Generate the data with a seeded
  generator, so a screenshot compares like for like.
- Leave out a block with one choice; the panel hides it.

## 4. Wire the studio

- If the project already has a studio, use it and its conventions.
- **Web, any framework or none:** copy [assets/studio.js](assets/studio.js), a dependency-free
  file that injects itself in a shadow root, and [assets/studio.d.ts](assets/studio.d.ts) into a
  dev-only folder. Call `createStudio` with the variants, `picked`, scenarios, options, and the
  page's themes. Load it only in development builds, for example behind `import.meta.env.DEV`.
- **Native (SwiftUI, Compose, Flutter, React Native):** read
  [references/contract.md](references/contract.md) and build the same studio natively.
- The page reads `studio.get()` and re-renders on `studio.subscribe`. In React that is
  `useSyncExternalStore(studio.subscribe, studio.get)`; key the variant on `mount` so switching
  replays entrances. Outside `?studio`, `get()` returns the picked variant and default values.
- Variants live beside the page as one file each and import nothing from each other. Production
  code imports nothing from the studio folder.
- The panel is chrome: its look stays the same in every project and is never restyled. Leave
  room for it: nothing the user judges may hide behind the bottom-right corner at desktop width.
- Keys: `1`–`9` variant, `[` `]` step, `D` state, `T` theme, `M` device, `-` `=` zoom, `R`
  replay, `I` collapse, plus each option's key.

## 5. Check

- Open every variant in every state, in both themes, at phone and desktop widths, through URLs
  such as `?studio&v=stack&d=empty&theme=dark&device=phone`. Screenshot each and look at them.
- The console is clean, nothing scrolls sideways at the smallest width, and every interaction
  responds.
- Present a table, one row per variant: name, axis, when it wins, what it costs. Don't
  pre-pick a favourite. Give the URL and the keys, then stop: the choice belongs to the user.

## 6. Promote

- On the user's pick, set `picked` and fold in the option values they settled on as the new
  defaults. Delete the losing variants, the unused options and samples, and remove the studio
  wiring if no other page uses it.
- For another round, keep the studio and propose new variants around the direction they liked.
