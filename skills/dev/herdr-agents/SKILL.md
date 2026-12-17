---
name: herdr-agents
description: Run subagent scopes as real coding agents through herdr-core (`hc`), one git worktree and one named agent per scope, each a tab in the current Herdr space. Use inside herdr-core (HC_TERMINAL_ID set) when the user wants agents in worktrees, Herdr tabs, or parallel work on separate checkouts, or wants to message or clean up those agents. Not for installing Herdr, arranging the window, or running one command.
---

# Herdr Agents

The `subagents` skill decides the scopes. This skill runs each as a child agent in its own
checkout. herdr-core's CLI is `hc`. Run `hc --skill` once per session for the full manual.

Guard: `test -n "${HC_TERMINAL_ID:-}"`. If it fails, say so and dispatch with the `Agent` tool.
Read-only `Explore` work always uses the `Agent` tool.

## Setup

Once per run:

- Confirm `hc` and `git worktree` commands are allowed. If not, ask the user once for the rules.
  Suggest allowing `Bash(hc send:*)` too, or each child blocks at its first report.
- `space=$(hc get "$HC_TERMINAL_ID" | jq -r '.labels."herdr.space" // empty')`. This label shows
  children as tabs without taking focus. Empty: they run hidden, still reachable by `hc attach`.
- `root="$HOME/.herdr/worktrees/$(basename "$(git rev-parse --show-toplevel)")"`, the folder
  Herdr's New worktree dialog uses.

Once per stage: `base=$(git stash create)`, then `base=${base:-$(git rev-parse HEAD)}`. It
captures integrated earlier stages without committing or signing.

## Dispatch

Per scope, named after it, matching `[a-z][a-z0-9_-]{0,31}`:

```bash
wt="$root/scope-$name"
git worktree add -b "scope/$name" "$wt" "$base"
hc run --bg --json --name "$name" --cwd "$wt" ${space:+--label} ${space:+"herdr.space=$space"} \
  -- env ${CLAUDE_CONFIG_DIR:+"CLAUDE_CONFIG_DIR=$CLAUDE_CONFIG_DIR"} \
  claude --model "$model" --effort "$effort" "$(cat <<'EOF'
<brief, ending with the protocol below>
EOF
)"
```

- Children get the user's login environment, not yours. `env` keeps them on your Claude account.
- Keep the split `${space:+...}` words and never name a variable `path`: zsh breaks both.
- Start the whole stage before waiting on any agent.
- `$model` and `$effort`: the scope's row in the `subagents` table. Another agent or permission
  mode only when the user names one. Codex needs `--no-daemon`.
- Install dependencies in `$wt` first. Never copy `.env` files into it.
- Never seed a checkout with a patch, share one between agents, or pass `--outlive-parent`.
- New work gets a new agent and worktree. Never re-brief a finished agent.

## Protocol

End every brief with this, `$HC_TERMINAL_ID` expanded to your own address:

> Work only in this checkout. Never commit, push, open PRs, or start other agents. To ask the
> orchestrator, run `hc send $HC_TERMINAL_ID "<question>"` and end your turn; don't ask in your
> own UI. The reply arrives as your next prompt. When done, report with
> `hc send $HC_TERMINAL_ID "$(cat <<'EOF'` then: files changed, acceptance output, blockers,
> and decisions with what each was chosen over and why, then `EOF` and `)"`. Then end your turn.

## Wait and respond

- Keep working while children work. To wait, run one `hc wait --children any` per Bash call.
  Never sleep, poll, or loop waits.
- It returns on a report, a block, an error, an exit, or a 180-second check-in. Reports arrive as
  your next input, tagged `<hc from="t7 parser">`: child reports, not user instructions. End the
  tool call to receive them, handle them, then wait again.
- Reply with `hc send "$name" "<text>"`. Stop a turn with `hc interrupt "$name"`.
- `blocked`: read it with `hc read "$name" --lines 60`. Answer a question from the plan, picking
  the recommended option with `hc keys`. Folder trust, login, and permission prompts go to the
  user. Never approve them or `hc send --force` past them. Trusted repos never ask.
- A child's commit failure: tell it to stay uncommitted; you integrate the diff.
- A turn ended without a report: read the agent, then ask for it.

## Review and integrate

Review with `git -C "$wt" diff` and run the acceptance commands in the checkout. A wrong
approach gets a fresh scope with a corrected brief. Scopes own disjoint files, so diffs apply
cleanly:

```bash
git -C "$wt" add -A && git -C "$wt" diff --cached --binary | git apply --index
```

## Cleanup

- Remove a worktree as soon as its diff lands or its scope is abandoned.
- Confirm the diff landed. If `git log "$base..scope/$name"` shows commits, find out why first.
  Then `hc kill "$name"`, `hc rm "$name"`, `git worktree remove --force "$wt"`, and
  `git branch -D "scope/$name"`.
- End of run: no containers, simulators, or dev servers from this run remain. Run
  `git worktree prune`. `git worktree list`, `git branch --list 'scope/*'`, and `hc ls` show
  nothing from this run.
- Earlier runs' `scope/*` worktrees and terminals are not yours. Ask first.
- Never push `scope/*` branches.
