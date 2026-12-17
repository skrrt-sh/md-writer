# art

Consistent image sets with [Higgsfield](https://higgsfield.ai): write the style once, build every
repeated object as a prop, then render and check the set. Premium product and promo videos, in code
or with AI video models, checked on every render. Needs the Higgsfield connector, or the signed-in
`higgsfield` CLI as a fallback, plus `jq`, `curl`, and ImageMagick. Videos also need FFmpeg and
`python3`, plus Node.js 22.19+ for the code route. AI video also needs the signed-in `higgsfield` CLI
for cost quotes and Higgsfield's `higgsfield-generate` skill
(`/plugin marketplace add higgsfield-ai/skills`, then `/plugin install higgsfield@higgsfield`).

This bucket is its own Claude Code plugin (`claude plugin install art@skrrt`), so its skills are
namespaced `/art:style`, `/art:prop`, `/art:image`, and `/art:video`.

- **[style](./style/SKILL.md)**: Turn reference images into a written style file and prove it on unrelated subjects with
  no images attached.
- **[prop](./prop/SKILL.md)**: Freeze an object's identity, render a master and every angle, and keep them as
  references.
- **[image](./image/SKILL.md)**: Render the set from the style file and props, check every image on a sheet, and
  re-render misses.
- **[video](./video/SKILL.md)**: Make a product or promo video from written rules, timed beats, and an approved
  storyboard, in code or with AI, and inspect every render.
