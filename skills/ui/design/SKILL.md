---
name: design
description: Design and build UI that looks crafted, not generic. Studies how the best modern products solve the same job, offers variants to compare, and checks the result on screen. Use for any visual or interaction work on web, mobile, or desktop: a new screen, flow, page, component, icon, animation, redesign, or "this looks bad / generic / not polished".
---

# Design

## 1. Load the craft skills

Invoke each skill below with the Skill tool at its step, once per session, in the main thread.
They change, so do not work from memory of them. `better-ui` and `better-colors` come from
`jakubkrehel/skills`; all others except `expo-native-ui` come from `emilkowalski/skills`. If the
Skill tool refuses one as user-only, read its installed `SKILL.md` and follow it. If one is
missing, say so in the report. Where they conflict, use Emil's values.

They cost about 25k tokens, so a subagent scope loads none: the orchestrator writes the rules
each UI scope needs into its brief (materials, corners, springs, curves, durations, states). A
scope whose brief has none loads them itself.

- Before designing anything: `emil-design-eng`, `apple-design`, `better-ui` for corners, shadows,
  and icons, and `better-colors` for palettes.
- Building motion: `animate` on the web, `animate-expo` in Expo. Expo screens add
  `expo-native-ui`. Phone web apps add `mobile-native`.
- Choosing a frontend library: `pick-ui-library`. Toasts with Sonner: `ask-sonner`.
- Follow them fully. Their taste is the bar: depth, blur, springs, and motion belong wherever
  they serve the interface.

## 2. Study modern products

- When the user names a reference app, study it first.
- For a new screen, flow, or redesign, look up 3 or more current, best-in-class products doing
  the same job live, such as Linear, Raycast, Stripe, and Apple's apps, and browse real flows on
  Mobbin or Refero. A change inside an existing pattern follows that pattern.
- Guidelines, in this order: the current Apple Human Interface Guidelines and WWDC design
  sessions; Emil Kowalski's and Rauno Freiberg's writing; Vercel's Web Interface Guidelines;
  Material 3 Expressive for Android only.
- Never cite or propose GOV.UK, NN/g, Baymard, Laws of UX, or generic UX blogs: they describe
  dated UI.
- Take the pattern users already expect, then make it this product's own.

## 3. Show before building

- Variants are optional: unless the user already chose, ask once before building whether they
  want 2 or 3 to compare. Yes: use the `studio` skill. No: build one and show screenshots.
- Iterate on the user's notes until they approve.
- Keep what the user likes. Change only what they flagged, and add states to existing artwork
  rather than redrawing it.

## 4. Build with care

- Extend the product's own components and tokens. One component per pattern, reused everywhere.
  In a redesign, stock tokens look generic (default greys, grey-black shadows, flat borders, one
  small radius scale), so replace them.
- Corners nest inward from the outermost container: inner = outer − padding − border, as
  `max(0px, calc(…))`. At zero or below the layers are independent: size each corner to its
  element. Pills stay `999px`.
- Squircle corners where the style calls for them, native first: SwiftUI `.continuous`, React
  Native `borderCurve`, CSS `corner-shape: squircle` in `@supports`. An SVG mask only when the
  look needs it, shadow on a wrapper. Judge nested ones by eye.
- Layered shadows tinted to the surface give depth, borders mark only structure, and greys lean
  toward the accent.
- The current mode and state are always obvious: what is on, what is running, what failed.
- Basic actions take one step. Power features stay reachable but out of the way.
- Nothing jumps: sizes hold across states, loaders fill the same box, and toggles stay in place.
- Motion is interruptible and reverses from where it is. Repeated toggles land on the nearest
  rest position.

## 5. Check it on screen

- Run it in the real app or browser and look at screenshots before reporting. A new screen or
  redesign: every changed screen, in both themes and at the smallest and largest size, with
  nothing scrolling sideways at the smallest. A smaller change: the changed states, in the themes
  and sizes it affects.
- Screenshot results, not every step: each image stays in context. A subagent scope checks only its own result; the orchestrator checks themes and sizes
  once on the integrated result.
- Step through motion: interrupt it, reverse it, toggle it quickly, and turn on reduced motion.
  Run `review-animations` once on new or reworked motion and fix what it flags.
- For a new screen or redesign, the main thread checks the integrated screens once against the
  final checklists in `better-ui` and `better-colors` and fixes what they flag.
- Asked to audit a whole app's motion: `improve-animations` and `find-animation-opportunities`.
