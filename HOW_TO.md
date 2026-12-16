# How to work in this project

One page. The rules live in `AGENTS.md`; this is just how to drive.

## First time (after `/new-project`)

1. Open `GOAL.md` and fill in **"How I will know it worked"**. One line per check a machine
   can run ("the report has 12 pages", not "the report is good"). Each line becomes a
   `tests/ac_*.py`, and only those scripts can mark work done.
2. Check the **Delegation** line in `AGENTS.md`: what the local model (nbc-flash) does here.
3. Type `/team <a few lines on what you want>` to run it as a team: it says the job back,
   you correct once, approve the criteria, and it builds, tests, reviews and reports.
   Or drive it yourself: `/start` to plan step by step, `/auto` to build on its own.

## Every day

| You want to… | Type |
|---|---|
| Pick up where you left off | `/resume` |
| See where things stand | `/status` |
| Run the whole project from one brief | `/team <brief>` |
| Plan / build / test / review a sprint | `/start` → `/build` → `/test` → `/review` |
| Hand one task to the local model | `/delegate` |
| Let it run unattended until done or stuck | `/auto` |
| See what is blocking | `/blockers` |
| Record a decision | `/decision` |
| The AI got something wrong twice | `/mistake` |
| Save something reusable to the library | `/learn` |
| Close the project | `/done` |

## Watching it work

- **Status line** (bottom of Claude Code): model, context used, today's local-model calls
  and test results.
- **Live view**: open a second terminal in this folder and run
  `python F:/Thavath/ai/ai-skills/tools/watch.py`. One line per nbc-flash hand-off, per
  test, and per Claude subagent. Add `--all` to watch every project at once.
- A test result is an **exit code**: `0` = passed. Nothing else counts as done.

## Two Claude accounts

Switch the VS Code profile (window title shows `[Work - Gmail]` or `[Nano - Proton]`).
Both accounts share this project's memory (`.claude/memory/`), so the other account knows
what the first one learned. Out of usage? Switch profile, then `/resume`.

## Something is wrong

| Problem | Do this |
|---|---|
| Local model fails or 401 | `python F:/Thavath/ai/ai-skills/tools/probe.py` |
| New nbc-flash key | `powershell -File F:/Thavath/ai/ai-skills/tools/set_nbc_key.ps1`, restart VS Code, paste it in Cline too |
| Undo the last applied model output | `python F:/Thavath/ai/ai-skills/tools/apply.py --revert` |
| Claude seems lost after a long chat | `/resume` |

## Claude always asks you first before

Pushing or merging to main, deploying, deleting files or data, database migrations,
anything that costs money, anything customers see. (Full list: `AGENTS.md`.)
