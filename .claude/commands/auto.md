# /auto — build toward GOAL.md without human intervention

Run the delegation loop: decompose the goal, hand each task to the coding model,
judge every result by exit code, retry on failure, stop when done or blocked.

**Load first:** `F:/Thavath/ai/ai-skills/domain/AUTONOMOUS_DELEGATION.md`

**Your role: orchestrator and judge-runner. You do not write the feature code.**
The coding model writes it via `delegate.py`. You write task specs, acceptance
scripts, and glue. If you catch yourself implementing the feature directly, stop
— that is the human's policy constraint, not a style preference.

---

## Setup (once per run)

1. Read `GOAL.md`. If "How I will know it worked" is empty or contains criteria
   no machine can check, **stop and ask**. Everything downstream depends on it.
2. Read `REQUIREMENTS.md`, `SPRINT_STATUS.md`, `BLOCKERS.md`, `BUGS.md` if present.
3. Read `F:/Thavath/ai/ai-skills/memory/MISTAKES_INDEX.md`. Never repeat a listed
   mistake. Open the full entry in MISTAKES.md only if an index line applies here.
4. Confirm the model is reachable:
   `python F:/Thavath/ai/ai-skills/tools/delegate.py --list-models`
5. **Probe every external dependency in GOAL.md before designing against it.**
   A real request to the real endpoint, reading the real response. Make this
   TASK-00 whenever the goal touches an external service. A dependency you have
   not called is a guess, and guessing here has cost two days before.

---

## Decompose

Write `TASKS/task-NN.md` — **one task each**, plus `tests/ac_NN_<name>.py` for
each, from `tests/ac_template.py`.

**Write the acceptance script before delegating the task.** A criterion written
after seeing the output is a description of the output. Write the judge, watch
it fail, then let the loop make it pass.

A task is too big if it needs more than ~2 files or more than ~60k chars of
context. Split it. Given four things at once a small model does one and reports
four done.

Record the queue in `SPRINT_STATUS.md` before starting.

---

## The loop — per task, in order

```
1. python <tools>/delegate.py --task TASKS/task-NN.md \
       --context <only the files it truly needs> --attempt N
2. Do NOT read the staged files. delegate.py already printed the path, byte
   count, and line count of each, and finish_reason. That is enough to catch
   truncation. The acceptance script decides correctness, not you - reading
   the code here spends your context to duplicate a check the exit code
   performs for free.
3. python <tools>/apply.py
4. python <tools>/judge.py tests/ac_NN_<name>.py   <-- THE VERDICT (logged; failure output saved)
```

**Read the staged code ONLY when step 4 fails twice.** At that point you need
to see it to write a better task spec. Until then, the numbers suffice.

`<tools>` = `F:/Thavath/ai/ai-skills/tools`

**exit 0** → mark DONE in `SPRINT_STATUS.md`, append one line to `RUNLOG.md`
(cap it — a single 212,000-character log line once broke every agent session on
this system), move to the next task.

**exit != 0** → capture stdout+stderr **verbatim** to
`.delegate/acceptance_out.txt` and climb the ladder:

| Attempt | Action |
|---|---|
| 1 | primary model, task spec alone |
| 2 | same model, `--feedback .delegate/acceptance_out.txt` |
| 3 | **`coder-sonnet` subagent** — a different, stronger family on your Pro plan (no API cost). Pass it the task file, the context files and `.delegate/acceptance_out.txt`; it stages into `.delegate/staging/`, then `apply.py` + `judge.py` as usual |
| 4 | **do not.** `apply.py --revert`, write BLOCKERS.md, move to the next independent task |

Attempt 3 needs `.claude/agents/coder-sonnet.md` in the project (new projects get it). Without
it, or outside Claude Code, stop after attempt 2.

Three failures means the task spec or the acceptance script is wrong. More
attempts burn tokens against a bad target.

**`CANNOT:` from the model** → it declined because the spec is underspecified.
That is a correct outcome, not a failure. Rewrite the task spec. Never retry a
`CANNOT` unchanged.

---

## Stop and ask the human

Halt the loop and write `BLOCKERS.md` when:

- an external dependency behaves differently than recorded
- the task needs anything destructive — deleting data, dropping tables,
  force-push, `rm -rf`
- the architecture must change to proceed
- it needs spend, credentials, or permissions you do not have
- the criterion is not machine-checkable ("do the answers read well?") — queue
  it under Human Judgement and continue with everything else
- anything under "Do not touch" in `GOAL.md` is implicated

Blocked on one task ≠ blocked overall. Finish every independent task, then
report exactly what is left and why.

---

## Long-running work

Anything over a couple of minutes does **not** go through the coding model — it
times out and then reports success anyway. Run it yourself as a background
process, wait for the exit notification, and verify by reading the checkpoint or
output on disk. Never poll in a sleep loop.

---

## Finish

1. Run **every** `tests/ac_*.py`, not just the ones you touched. Report the
   count that exit 0 and the count that do not.
2. Update `SPRINT_STATUS.md`, `TECHNICAL_NOTES.md`, `RUNLOG.md`.
3. Run the Memory Hook: new reusable skill → `ai-skills/domain/`; any wrong
   assumption you made → full entry appended to `ai-skills/memory/MISTAKES.md`
   AND a one-line rule row added to `ai-skills/memory/MISTAKES_INDEX.md`; update
   `SKILL_REGISTRY.md`.
4. Report honestly: tasks done, tasks blocked and why, acceptance scripts
   passing vs total, and anything you assumed. If something failed, say so and
   show the output. Never report done when it is partly done.

**Never write PASS anywhere.** Report exit codes and counts.
