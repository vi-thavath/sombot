---
description: Manually extract a reusable skill from this session into global memory
argument-hint: [topic]
---

Manually extract a reusable skill from this session. Topic: $ARGUMENTS

Read: F:/Thavath/ai/ai-skills/memory/MEMORY_HOOK.md
Follow the "MANUAL TRIGGER: /learn [topic]" section exactly:
ask the user what was figured out, what the gotchas were, and which model
it worked on. Then create the skill file in
F:/Thavath/ai/ai-skills/domain/
and update
F:/Thavath/ai/ai-skills/memory/SKILL_REGISTRY.md

After saving the skill file, finish the wiring (a skill without it is invisible to
Cline and Antigravity - MISTAKE-045, and the 2026-09 gap in SKILL_REGISTRY.md section 8):
- Add a curated description for the new file to `$Descriptions` in
  F:/Thavath/ai/ai-skills/tools/mirror_skills.ps1 (symptom-led, under 1024 chars, no
  ": " inside it). Skip only for behavioural skills.
- Run `powershell -File F:/Thavath/ai/ai-skills/tools/mirror_skills.ps1 -DryRun`, show
  what changes, then run it without -DryRun.
- Run `python F:/Thavath/ai/ai-skills/tools/check_library.py` and report checks/failures.
