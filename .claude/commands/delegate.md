# /delegate — hand ONE task to the coding model

Single-step version of `/auto`. Use when you want one specific thing built and
judged, without starting the full loop.

**Load first:** `F:/Thavath/ai/ai-skills/domain/AUTONOMOUS_DELEGATION.md`

`<tools>` = `F:/Thavath/ai/ai-skills/tools`

---

## Steps

**1. Write the acceptance script first.** `tests/ac_NN_<name>.py`, from
`tests/ac_template.py`. Before delegating, not after. A criterion written after
seeing the output is a description of the output.

Run it now and confirm it FAILS. An acceptance script that passes against
nonexistent code is testing nothing — this catches a bad import path or an
assert that can never fire.

**2. Write the task spec.** `TASKS/task-NN.md`. Exactly one task. State what to
build and the observable behaviour required. Do not paste the acceptance script
into it — the model would write code shaped to the test rather than to the
requirement.

**3. Delegate.**
```
python <tools>/delegate.py --task TASKS/task-NN.md --context <narrow files>
```
Pass only files the model genuinely needs. Context is the expensive part, and
over ~60k chars it refuses — correctly, since a task needing that much context
is not scoped tightly enough to delegate.

**4. Apply.** Do not read the staged files; `delegate.py` printed byte and line
counts, which is enough to catch truncation.
```
python <tools>/apply.py --list      # optional: what would change
python <tools>/apply.py
```

**5. Judge.**
```
python <tools>/judge.py tests/ac_NN_<name>.py   # same exit code, also logged for watch.py
```
The exit code is the entire result. `0` done, anything else not done.

**6. On failure**, capture the output verbatim and climb the ladder:
```
python <tools>/judge.py tests/ac_NN_<name>.py   # failing output is already in .delegate/acceptance_out.txt
python <tools>/delegate.py --task TASKS/task-NN.md --context <files> \
    --feedback .delegate/acceptance_out.txt --attempt 2
```
**Attempt 3 is Sonnet**, not nbc-flash again (the bank key serves one model, so a third
nbc-flash roll is the same dice). Spawn the `coder-sonnet` subagent with the task file, the
context files and `.delegate/acceptance_out.txt`. It stages into `.delegate/staging/`; then
`apply.py` and `judge.py` exactly as above. Still failing → `apply.py --revert`, write
BLOCKERS.md, say what is blocked. No `.claude/agents/coder-sonnet.md` in the project → stop
after attempt 2.

---

## Rules

- **You do not write the feature code.** The model does. That is the point.
- **Never write PASS.** Report the exit code.
- `CANNOT:` from the model means the spec is underspecified. Fix the spec; never
  retry it unchanged.
- Wrong result after apply? `python <tools>/apply.py --revert` restores exactly
  what was there before.

## Useful

```
python <tools>/delegate.py --list-models      # what is configured
python <tools>/delegate.py --task T.md --dry-run   # see the prompt, spend nothing
python <tools>/apply.py --revert              # undo the last apply
```
