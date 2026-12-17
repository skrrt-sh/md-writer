# Craft

What makes a product video read as premium, with the evidence behind each rule in `SKILL.md`.

## Sources

- A: leo (Intently studio, 50+ fintech product videos), "Make your product videos look expensive
  (Apple Framework)", x.com/leomeethewoo/status/2103529310208606701, 2026-09-25.
- B: the same author, "How Apple makes their product videos look expensive",
  x.com/leomeethewoo/status/2098032450731720823, 2026-09-10.
- C: the 13 videos embedded in A and B, measured with ffmpeg: seven from A, six from B (Apple
  AirPods and Apple Watch among them).
- D: HyperFrames' prompting guide, hyperframes.heygen.com/prompting/overview.
- F: Hevner 1937; Bruner 1990, "Music, Mood, and Marketing" (J. Marketing); Kellaris & Kent 1993
  (J. Consumer Psychology); "Tempo Tactics", Journal of Advertising Research 2025 (26,025 real
  video ads and 3 experiments).
- G: a field test, 2026-12: a fresh agent ran this skill end to end on a 20 s code-route launch
  promo.
- H: DistroKid, "Opting into Loudness Normalization",
  support.distrokid.com/hc/en-us/articles/4406027837587.
- I: a second field test, 2026-12-05: three directions for one 20 s code-route launch promo,
  through the storyboard.

## Intention

The root principle (A): nothing happens by accident. Font, background, music, and colour each have
a stated purpose. Premium mostly comes from not doing what cheapens a video: piled-up effects,
unneeded sound effects, mismatched music (A's example: rap music on a premium product). Real rules
per kind of video, kept across videos (about 3 colours, the same backgrounds, one music family per
kind of project), make the audience read every choice as decided. Everything else follows.

## Design first

- Every good video starts as good design: each frame is storyboarded as a still before anything
  moves. A's studio has 5 product designers storyboarding frame by frame in Figma. One of A's
  videos puts a "Design Layout" frame above each "Result" frame, and the render matches the still;
  another is the Figma board itself, one row per section with every key frame drawn.
- One shot, one idea. Every scene has room to breathe; the emptiness is what reads as expensive.
- Key objects sit in the centre of the frame. The background follows the brand rules and never
  competes with the key object.
- The product is the hero. The feature shots in C's videos centre a product, its UI, or someone
  using it, with one or two short lines of copy; one of A's (a fintech app) is all phone UI and
  what it produces: a counter ticking to 1000, a credit line, a deposit
  button. G passed every measured check and still read as a slide deck: a pale ground with only
  text lines and command pills, and the same caption under five beats.
- Real output for a product with no UI (CLI, API, agent skills): a terminal session, a diff, a
  PR page, captured or rebuilt from a real source.
- Small text must read on a phone; in I, PR and release text was unreadable at phone size. Push
  in or crop to the key line, and check a settled frame downscaled to the platform's phone width.
- Colour (B): a quiet ground, usually black or white, and one loud thing. All colour lives on the
  product or UI; never bright on bright, so contrast does the work. Lifestyle shots may open the
  palette, then snap back to the void.
- Type (B): one or two brand typefaces at most. Titles, UI, and disclaimers follow the same rules
  for the whole video.
- Apple AirPods, 44 s (B): an on-screen chapter bar reads Hook, Feature 1-7, Outro. Each feature
  has its own single colour world (orange for transparency, purple for spatial audio, green for
  battery). Grounds alternate black and white, the product stays centred, and copy is one or two
  short lines.
- Apple Watch, 22 s (A, B): headlines build word by word ("It's a", then "work of heart."), one
  claim per shot ("24-hour battery life", "fast charging", "Stunning finishes"). It ends on product,
  name, and logo, with legal text small at the bottom: the end card to copy.

## Beats

HyperFrames' prompting guide (D) agrees with A: give every second a job; ask for a hold but say
what stays alive; quote on-screen copy exactly; write timings out ("the counter is gone by 4.2 s;
at 4.2 s READY stamps in"); change one variable per iteration; state absolute targets, not
relative ones.

In G, a beat that held only a transition had an empty storyboard still.

## Motion

- Ease every keyframe and overlap them. Linear motion looks cheap and out of place;
  [look.md](look.md) allows it only for constant motion and sets the curves. A's demo shows
  two dots with linear and eased value and speed graphs: the eased speed graph has a sharp peak,
  fast through the middle with a long soft settle.
- Overlap: the next element starts before the previous one finishes, so motion flows instead of
  queueing.
- Transitions: when one scene flows into the next, the viewer accepts that it belongs there. Avoid
  direct cuts unless the message needs one. Apple's cuts almost disappear: no flashy transitions,
  no hard jumps (B). Techniques seen in A's videos: an object carries across the boundary, shapes
  morph into the next layout, the camera pushes into UI.

## Rhythm

Pace is not linear: speed up, slow down, or hold by section. Shot lengths from scene-cut detection
at threshold 0.2, the same as `inspect.sh`. Cross-dissolves and morphs are not detected, so these
are minimums.

| Video | Length | Shots (s) |
| --- | --- | --- |
| Apple Watch | 22 s | 5.2, 1.3, 0.6, 1.0, 1.0, 2.9, 2.4, then 7.7 on tagline and logo |
| Apple AirPods | 44 s | 2.4, 2.1, 1.3, 0.8, 3.3, 3.4, 1.9, 2.2, 1.6, 2.3, 2.5, 1.6, 4.0, then a 14 s outro (logo, legal) |
| A clip from B | 10.5 s | 1.3, 2.7, 6.5 |

- Apple Watch: a slow open, a burst of short shots on battery and charging, slower on finishes, a
  long resolve.
- Some short clips (2-9 s) are single continuous moves with no cut at all. A continuous film has
  no detected cuts (G's had none in 20 s), so its rhythm is read from strips at the beat
  boundaries in `beats.md`.

## Music

The soundtrack sets the energy. Choose the BPM first, then the genre for the audience (A). The
music is locked to the cut, at the film's tempo, not a random track underneath (B).

A title is not a measurement: in G, a track titled "120 BpM" measured 112.

A's studio heuristic, unverified beyond his practice:

| BPM | Reads as |
| --- | --- |
| 60-80 | regal, cinematic, heritage |
| 90-110 | smooth, cool, effortless |
| 115-123 | elite, kinetic, sophisticated |
| above 123 | drive and hype; fits some projects and destroys others |

The literature (F) supports the direction only: faster tempo raises arousal and reads as happy or
exhilarating; slow tempo reads as tranquil and solemn (Hevner 1937; Bruner 1990; Kellaris & Kent
1993). JAR 2025: fast tempo raised purchase intention for promotion-focused ads (gains, upside) and
had no meaningful effect for prevention-focused ones (safety, security, avoiding loss). Tempo is a
lever for "get more" messages, not "stay safe" ones.

## Sound design

- The finishing touch. SFX are almost absent: only the hits that matter, never loud, never
  fighting the picture (A, B).
- After the SFX pass, go through the whole thing and ask what feels off. Remove any effect that is
  too loud, out of place, or does not help people stay engaged or understand the product (A).
- Loudness: the reference uploads measure -8.4 to -24.2 LUFS integrated. They are X re-encodes and
  the spread is wide, so no target follows from them. The fallback for a platform with no
  published spec is Spotify's recommended setting, as H documents it: -14 LUFS integrated, true
  peak at or below -1 dBTP.
