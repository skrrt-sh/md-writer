---
name: video
description: Make videos that look intentional and premium, in code (HyperFrames, or Remotion where the project has it) or with AI video models through `higgsfield-generate`. Use when asked to make, edit, or review a product, promo, launch, feature, or social video, a motion graphic, or an AI-generated clip. Not for still images (`image`), art styles (`style`), props (`prop`), or UI animation inside an app (`ui:design`, `animate`).
allowed-tools: Bash(${CLAUDE_SKILL_DIR}/scripts/inspect.sh:*)
---

# Video

Files: `video/<name>/`, or the project's video folder; never `/tmp`. An existing video: run
stage 7, then fix from the earliest failing stage.

- Without the user's approval: no telemetry, usage beacon, or feedback command; no global
  installs.

## 1. Brief

- `brief.md`: goal, audience, the one message, platform, aspect ratio, duration, on-screen copy
  quoted exactly, real brand assets (logo, screenshots, UI) from their source, and the brand's
  site or app URL, else its logo, fonts, colours, and screenshots asked from the user; never
  invent a look. Several directions: [look.md](references/look.md).
- Route: code (HyperFrames by default) for UI, type, data, product screens
  ([references/code.md](references/code.md)); AI for live action, a physical product, people,
  environments ([references/ai.md](references/ai.md)).
- Gate: `brief.md` holds every item and the route.

## 2. Rules

- The look is the brand's design system: read the brief's URL in a browser (`:root` tokens,
  computed styles on real elements, a screenshot), then load only the visual rules of
  `emil-design-eng`, `apple-design`, and `animate`: [references/look.md](references/look.md).
- `rules.md` before any frame; each choice with its purpose, each token with its source:
  - Colour: about 3 brand tokens; a quiet ground, one loud accent per beat.
  - Type: one or two brand typefaces, weight and tracking per size, kept throughout.
  - Backgrounds: a fixed set in brand radii, materials, imagery; none competes with the hero.
  - Easing (the brand's curves, else `look.md`'s) and transition vocabulary.
  - Music: BPM band, then genre for the audience ([references/craft.md](references/craft.md)).
  - SFX policy: which hits get a sound.
- Gate: all six, with purpose and source; a generic default the brand doesn't use (a system or
  stock font, stock blue, pale ground) fails; a font the real output needs (Nerd Font
  status-line icons) passes, declared.

## 3. Beats

- `beats.md`: a hook, one idea per beat, a resolving end card. Per beat: absolute start and
  end, a caption quoted exactly and never repeated, the hero, what moves, what stays alive in a
  hold.
- Each beat's hero is the product doing its job, centred: its UI, else its real output
  ([craft.md](references/craft.md)), or the physical thing; never invented. Type supports, never
  replaces it; type alone only on hook, short bridges, and end card.
- A transition belongs to the beat it lands in; no transition-only beats.
- Rhythm from `craft.md`'s measured shots, never an even split.
- Gate: beats cover the full duration, one idea and caption each; the end card holds.

## 4. Storyboard

- A still per beat, per the route's reference, tiled into `storyboard/sheet.jpg`.
- Get the sheet approved before animating; told to just build it, say so in the report.
- Gate, per frame: one idea, stage 3's hero, room to breathe, `rules.md` held, copy exact and
  readable at phone size ([craft.md](references/craft.md)).

## 5. Motion

- Every tween on a `rules.md` curve, overlapping; steps only for discrete changes (typing,
  counters). Detail: [look.md](references/look.md).
- Transitions carry across the boundary ([craft.md](references/craft.md)); a hard cut only where
  the message needs one.
- Gate: the source or shot prompts hold to both; every transition is in `rules.md`.

## 6. Sound

- Measure a track's BPM, never trusting its title; change tempo only with a stated reason.
- Music in the `rules.md` band: owned or free-licensed first; generated (`higgsfield-generate`)
  only once its quoted credit cost is approved. Neither: cut on a stated BPM grid,
  deliver silent, and say so.
- SFX per the policy, never loud; then review the mix (`craft.md`).
- Loudness: the platform's published spec, else `craft.md`'s fallback.
- Gate: `beats.md` names the measured BPM and each SFX's time and purpose; beat boundaries fall
  on its grid.

## 7. Check

- After every render, with `beats.md`'s beat boundaries:

  ```bash
  ${CLAUDE_SKILL_DIR}/scripts/inspect.sh <video> video/<name>/inspect <t1,t2,...>
  ```

- Read every output, each `transitions/` strip included. Fix until:
  - The sheet matches the storyboard and `rules.md`.
  - No jump in any strip: the object carries across, nothing pops.
  - Copy exact, nothing cut off at the edge.
  - Rhythm: `beats.md` matches the beat strips and any detected cuts.
  - Audio present or reported silent; loudness meets stage 6.
- Gate: the latest `inspect/` is of the final render and passes every line.

## 8. Deliver

- H.264 yuv420p MP4 with faststart, plus `renders/poster.jpg` from the end card or hero frame.
- Other aspect ratios only when asked, each checked again.
- Gate: the delivered file's `report.txt` confirms all three; the poster exists.
