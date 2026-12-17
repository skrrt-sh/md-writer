# Code route

For UI, type, data, and product screens. HyperFrames by default; Remotion only when the project
already uses it. This skill does not teach either renderer: load its own skills and follow them.

## HyperFrames

HyperFrames (HeyGen, github.com/heygen-com/hyperframes): Apache 2.0, no per-render fees. A video
is HTML and CSS with seekable animation (GSAP, CSS, Lottie, Three.js, WAAPI), timed with
`class="clip"`, `data-start`, and `data-duration`, and rendered deterministically by headless
Chrome and FFmpeg. Needs Node 22.19+ and FFmpeg.

1. Before the first `npx hyperframes` call, set `HYPERFRAMES_NO_TELEMETRY=1` and `DO_NOT_TRACK=1`
   (no telemetry), plus `HYPERFRAMES_SKIP_SKILLS=1` and `HYPERFRAMES_NO_UPDATE_CHECK=1` (no skill
   installs, no update checks).
2. New project: from the home folder, so the project's `node_modules` and `.npmrc` cannot pick the
   CLI, run `npx hyperframes init <project-root>/video/<name>/project --skip-skills` with an
   absolute path, always. Without the flag, `init` installs its skills globally into Claude Code
   (`skills add … --global --agent claude-code`), not into the project.
3. Load its skills when the session already has them: `/hyperframes`, plus `/hyperframes-cli` and
   `/media-use` (media sourcing) when the job needs them. Otherwise read the copies bundled in the
   npm package, `node_modules/hyperframes/dist/skills/` (under `~/.npm/_npx/*/` when it ran through
   npx), and follow them for the render contract. Installing them globally
   (`npx hyperframes skills update`) needs the user's approval. So does the block catalogue
   `hyperframes-registry`, which is not in the npm bundle:
   `npx skills add heygen-com/hyperframes --skill hyperframes-registry`.
   - Their CLI rule: every `npx hyperframes <command>` means
     `node <SKILLS>/hyperframes/scripts/plugin-cli.mjs <command>`, run in the project, where
     `<SKILLS>` holds the loaded `hyperframes/` skill; never `npx hyperframes` in the project
     directly. The launcher starts npm in the home folder, so the project's `package.json`,
     `node_modules`, and `.npmrc` cannot pick the CLI, and it passes step 1's variables on. Once
     the skills are loaded, run every `npx hyperframes` line in this file that way. Only a call
     made before the bundle is on disk (the first `init`, when npx has not fetched it) runs as
     step 2 says.
   - Skip what they ask you to run that `SKILL.md` rules out: `events` (the usage beacon) and
     `feedback` (reports to HeyGen). Skip `usage --json` too: it sends no telemetry, but it reads
     the harness's plan usage, which a film does not need.
4. Build each beat from `beats.md`, with the `rules.md` colours, type, easing, and transitions.
   Load the brand's typefaces from their source: the brand's own font files, or the foundry or
   Google Fonts source its site uses ([look.md](look.md)). Put the colour tokens and curves in
   CSS custom properties, verbatim from `rules.md`. Place real brand assets from their source
   files.
5. Storyboard stills: snapshot every beat's time in one run, the way its skills describe, into
   `video/<name>/stills/`, never `storyboard/`: `snapshot -o` clears its folder first. Copy the
   stills into `storyboard/` and tile them into the skill's `storyboard/sheet.jpg`, the
   storyboard gate. HyperFrames' own storyboard tooling is optional.
6. Loop: `npx hyperframes preview` while building, `npx hyperframes check --json` and fix every
   finding, then `npx hyperframes render` into `renders/`, then the skill's Check stage.

## Remotion

React-based, with a mature Lambda renderer and its own agent skills
(`npx skills add remotion-dev/skills`). Source-available licence: free for individuals and
companies of up to 3 people; larger companies need a paid Company License. Use it only when the
project already does, and follow its skills for rendering.
