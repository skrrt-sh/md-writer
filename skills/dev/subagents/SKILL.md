---
name: subagents
description: Orchestrate subagents for work that splits into independent scopes. The main thread plans, briefs, and reviews; scoped subagents write the code, each on a model and effort level chosen for its scope. Use when a plan has several scopes that can be built in parallel, or whenever the user asks for subagents, parallel work, or handing work to agents, even without the word subagent. A single scope is implemented directly.
---

# Subagents

Workers are most of a session's spend: each costs a brief, a second code read, and a
review.

## Delegate or not

- One scope, or scopes that share files: implement it in the main thread and say so.
- Delegate two or more scopes that need none of each other's in-progress work, or when the user
  asks for agents.
- Reading that would flood the main context goes to a read-only `Explore` subagent.
- Asked for agents on unsplittable work, such as one function: say why and propose a
  collision-free split.

## Roles

- The orchestrator plans, briefs, reviews, and integrates. It fixes small review issues, such as a
  rename. Larger ones are new scopes.
- Subagents are `general-purpose`. Set `model` and `effort` on every dispatch; defaults inherit
  the orchestrator's price. Report what each scope ran on.

  | Scope | Model | Effort |
  | --- | --- | --- |
  | Read-only search (`Explore`) | `sonnet` | `low` |
  | Mechanical with a settled contract: boilerplate, pattern migrations, specified tests | `sonnet` | `medium` |
  | Ordinary feature or fix | `opus` | `medium` |
  | Design judgment, hard debugging, concurrency, money, auth, data migration | `opus` | `high` |
  | The real-app check on devices or a browser | the orchestrator's | `medium` |

- Never a model above the orchestrator's, or effort above `high`. Move a scope up a row only after
  its worker fails for a reason a stronger model would fix. The user's choice wins.
- No `fork`: every worker would pay for the orchestrator's context and model.
- One subagent per scope; none spawns subagents. At most five running, or the user's lower limit;
  more scopes run in stages.

## Process

1. Assess. Fetch first, work from the latest target branch, and check open PRs for overlapping
   work. Check the plan against the code; correct a wrong plan with the user before briefing.
   Without an outline, draft one and confirm it.
2. Split. Every file belongs to exactly one scope. Generated files, such as lockfiles and
   snapshots, belong to one scope per stage; regenerate them after integrating. Contracts land
   in a stage before their consumers.
3. Brief. Brief later stages from what earlier stages landed. State the goal, the
   relevant existing code, the files it owns, the files off limits, the contracts it builds
   against, the one acceptance command, the quality bar, and the report format: files changed,
   acceptance output, blockers, and each decision with what it was chosen over and why.
4. Dispatch a stage's agents in one message. Review: read the diff, check file ownership,
   and run the full build, tests, and lint once for the stage. Search for an existing component
   or helper matching each new one; merge duplicates. A summary is a claim; the diff is the
   evidence. A larger issue goes to a new subagent with a corrected brief, never back to the one
   that erred. Before stopping an agent, salvage its diff. Newly found work becomes a later
   scope. A wrong approach: redraw the affected scopes and tell the user why. Only the user
   changes the goal.
5. Finish. Run the `testing` skill's real-app check once, on the integrated result; a long one,
   such as two simulators, goes to one verification subagent. Verify every scope item landed,
   nothing beyond it, and no `HACK:` comment remains. Report per the `reporting` skill: what
   each stage delivered, commands and output, and decisions for approval.

## Quality bar

In every brief and review.

- The other `dev` skills bind workers. Name the ones the scope needs.
- A worker runs only what proves its scope: the acceptance command, a screenshot of its UI result,
  or a bug's repro. Only a verification scope runs suites or devices: every run is re-read each
  step.
- UI scopes follow the `design` skill, which defines their brief. A subagent returns its variants;
  the main thread shows them, dispatches integration only after the user picks one, and runs the
  skill's screen check on the result.
- Never read `.env` files, keys, or process lists. Never use the user's servers, databases,
  devices, or ports; start and stop your own.
- Never ask the user: take the recommended option and report it.
- Do not touch git; the orchestrator does.
- Report failing as failing, skipped as skipped, guesses as guesses.
