# term

Terminal look and feel for Claude Code.

This bucket is its own Claude Code plugin (`claude plugin install term@skrrt`), so its skills are
namespaced `/term:<name>`.

- **[statusline](./statusline/SKILL.md)**: Install the Catppuccin Mocha status line: model, folder, git branch, lines
  changed, context use, and the 5-hour and weekly rate limits. Needs `python3`, `jq`, and a Nerd Font.
