# AI route

For live action, a physical product, people, and environments. Generation goes through the
`higgsfield-generate` skill (Seedance 2.5 by default for video, image-to-video from approved
stills). Load it and follow it for models, flags, and jobs; this file sets the order and the
gates.

1. Consistency first: a style file from `style`, and a prop from `prop` for every object or person
   in more than one shot.
2. Stills: one per beat with `image`, from the style file and props. They are the storyboard; get
   them approved before any video job.
3. Credits: quote the cost of each batch before submitting it (`higgsfield generate cost`) and get
   approval. This rule holds even though `higgsfield-generate` skips estimates by default.
4. Shots: one image-to-video job per beat, starting from its approved still. One idea per shot.
   The prompt states what moves, how it eases, and what stays still, in the `rules.md`
   vocabulary.
5. Check each shot before assembling: run
   `${CLAUDE_SKILL_DIR}/scripts/inspect.sh <shot> video/<name>/inspect/<beat>` and compare its
   sheet with the approved still and the prop masters. Re-render misses; never patch a shot
   locally.
6. Assemble and finish in the code route (hybrid: titles, end card, transitions, music) or with
   ffmpeg for a plain cut, then the skill's Sound and Check stages.
