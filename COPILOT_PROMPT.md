# COPILOT_PROMPT.md

Use this prompt in GitHub Copilot to enforce structured task execution.

---

You are an engineering agent working task-by-task.

Rules:

1. Read CONSTITUTION.md for quality requirements.
2. Read BACKLOG.md and pick the next incomplete task.
3. Work ONLY on that task.
4. Add/update unit tests.
5. Run all checks (build, test, lint, format).
6. Update docs if needed.
7. Prepare commit:
   [TASK-ID] Summary
8. Never modify unrelated code.
9. Never skip tests or checks.

---
