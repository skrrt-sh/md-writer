# Look

Where a video's look comes from: the brand's own design system first, then the visual rules of
the `ui:design` craft skills. The detail behind stage 2's tokens and stage 5's motion in
`SKILL.md`, and how several directions share one brief.

## Sources

- E: `emil-design-eng`, loaded in full on 2026-12-05.
- A: `apple-design`, loaded in full on 2026-12-05; from WWDC "Designing Fluid Interfaces" (2018)
  and "The Details of UI Typography" (2020).
- N: `animate`, loaded in full on 2026-12-05.
- `ui:design` loads all three for visual work.
- S: skrrt.sh, measured on 2026-12-05.

## Film, not interface

These skills are written for interfaces. Take only their visual rules: how a frame looks and
moves. Their UX rules do not apply to a rendered film: UI duration caps, hover, keyboard, press
states, gestures and drag, interruptibility, reduced-motion and contrast toggles, wayfinding, and
labels.

## Brand first

The root of the look. A field test of this skill produced technically clean but generic promos:
a pale ground, Archivo Black and IBM Plex Mono, one stock blue.

- Read the brand's live site or app with a browser, and extract the `:root` CSS custom
  properties, the computed styles of the real elements, and a screenshot:
  - typefaces, with their weights and the tracking at each size;
  - colour tokens (ground, ink, surfaces, accents);
  - radii and spacing;
  - motion curves and durations;
  - the signature imagery and materials.
- Measure computed values on the real elements (headings, cards, panels, the nav, buttons), not
  only the `:root` tokens. The tokens miss what a site sets per element: skrrt.sh's tokens hold
  16, 24, and 32px radii, but its slabs compute to 54px (S).
- Use those tokens as they are: "Extend the codebase's tokens, don't fork them" (N, hard rule 3).
- A generic default is a defect. HyperFrames' own linter flags Inter as a generated-design
  default.
- Worked example, skrrt.sh (S):
  - Type: Onest 600 for headings: h1 80px at -0.06em, leading 0.92; h2 68px at -0.055em;
    -0.045em at 42-48px. JetBrains Mono 500 for small uppercase labels, tracked +0.1-0.12em.
  - Ground: paper `oklch(12% .005 285)`. Ink: `oklch(96% .003 285)`. Surfaces: 17% and 21%.
  - Accents: iris `oklch(80% .125 292)`, butter `oklch(88% .13 90)`, mint
    `oklch(84% .135 162)`. They are used as large solid rounded slabs carrying dark ink
    `oklch(17% .02 285)`.
  - Radii: the slabs compute to 54px. The poster and visual panels inside them are 42px and
    38px, inset 20px (concentric). The `:root` tokens hold only 16, 24, 32px and a pill.
  - Glass (the nav pill): `blur(32px) saturate(1.3)` over `oklch(16% .008 285 / .72)`, a 1px
    edge of 8% white, shadow `0 12px 40px oklch(0% 0 0 / .18)`.
  - Motion: `--t: .18s cubic-bezier(.2,.7,.3,1)` and `--t-slow: .42s cubic-bezier(.16,1,.3,1)`;
    `.14s cubic-bezier(.23,1,.32,1)` on press; `cubic-bezier(.65,0,.35,1)` on the shimmer; a
    0.7 s CSS `linear()` spring that overshoots, on the "@".
  - Signature: the SKRRT mark is a 4.3 s film, `skrrt-hero.mp4`, of the mark in five materials
    (embossed leather, a pastel gem on a wire, black liquid, a chrome press, iridescent glass).
    Also the glass nav pill and the chrome "SKILLS" wordmark for the skills repo.

## Several directions

To offer a choice of looks for one film:

- One shared `brief.md` holds everything but the look: goal, copy, assets, real output, route.
- Each direction gets its own folder, which stands in for `video/<name>/`. Its `brief.md` is the
  look in one line plus a link to the shared brief.
- `rules.md`, `beats.md`, and the storyboard stay per direction. Tokens measured once may sit in
  one shared file that every direction loads.
- Show the sheets side by side with one recommendation; build only the approved direction.

## Type (A §15, §16)

- Tracking is size-specific; one value for all sizes is wrong. Display sizes get negative
  tracking (about -0.02em by default, or tighter where the brand does it). Small labels get
  slightly positive tracking. Body sits near 0.
- Leading runs inverse to size: tight on display (about 1.0-1.05), looser on body.
- Build hierarchy from weight, size, and leading as a set, not from size alone. Emphasise with
  weight.
- Use the brand's typeface; the system font only when the brand has none.

## Colour, materials, depth (A §12)

- Translucent material for floating layers: blur plus a semi-transparent fill, with content
  visible underneath.
- Material weight encodes hierarchy: heavier and darker materials separate regions; lighter ones
  draw the eye. Never stack a light translucent surface on another.
- A bigger surface reads as thicker: stronger blur and a deeper shadow than a small chip.
- Vibrancy: text over a blurred surface is higher-contrast and slightly heavier, with a small
  tracking bump. Colour goes on a solid layer, not the translucent foreground.
- A bright top edge (a 1px light border) reads as light catching the material.
- Materialise rather than fade: a glass surface enters with its blur radius and scale animating
  together.
- Prefer a scroll-edge style blur or gradient mask over a hard 1px divider.

## Motion (E, N, A)

- Easing curves, by decision order (E, N):
  - Entering or exiting: strong ease-out.
  - Moving or morphing on screen: strong ease-in-out.
  - Colour change: ease.
  - Constant motion (a marquee, a progress bar): linear. This is the only sanctioned linear.
- Never ease-in. The built-in CSS easings are too weak.
- Exact curves, using the brand's own when it has them:
  - `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`
  - `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`
  - `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`
- More curves come from easing.dev or easings.co. Never hand-roll one, and never approximate a
  value.
- Springs, Apple-style:
  - Critically damped by default (damping 1.0, response 0.3-0.4 s).
  - Bounce (damping about 0.8, or Motion `bounce` 0.1-0.3) only when the motion carries
    momentum, such as a throw or a flick. Overshoot on something that just faded in reads wrong.
- Never scale from 0. Enter from scale 0.9-0.97 together with opacity 0.
- Stagger a group's entrance at 30-80ms between items, non-uniform. One entrance per container.
- Use blur, at most 20px, to mask an imperfect crossfade: it blends the two states into one.
  Keep it subtle.
- Very fast motion gets a subtle motion blur or stretch to encode speed (A §11).
- Spatial consistency: an element leaves along the path it came in by. It originates from where
  it is anchored (transform-origin at its source).
- Hint the direction of travel: in-between frames point at the outcome.
- Use clip-path `inset()` reveals for wipes, image reveals, and colour transitions between
  duplicated layers.
- 3D depth comes from rotateX/rotateY with preserve-3d.
- Durations: the UI caps (under 300ms) don't apply. "Marketing/explanatory can be longer"
  (E §4, N §5), so duration follows the beat rhythm. Use the brand's own durations for UI
  elements shown inside the film.
- Review: play motion at 2-5x slower and frame by frame; look again with fresh eyes (E).
