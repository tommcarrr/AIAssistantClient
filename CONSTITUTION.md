# CONSTITUTION.md

## Purpose
Defines how work must be executed on the chat widget and sample React application by AI agents or humans, with strict quality, testing, and documentation standards.

## Principles
- Quality over speed.
- Small, verifiable tasks.
- Reproducible builds.
- Explicit, documented decisions.
- No hidden behaviour.

## Definition of Done
1. Code compiles with zero TypeScript errors.
2. All tests pass.
3. Linting and formatting pass.
4. No TODO/FIXME without ticket.
5. Documentation updated where needed.
6. All CI checks pass.
7. Behaviour matches task acceptance criteria.

## Coding Standards
- Strong typing, no `any`.
- Pure functions where possible.
- Clear error handling.
- No global state except intentional `window.ChatWidget`.
- Sanitise HTML from Markdown.

## Testing Requirements
- Unit tests for widget logic, state transitions, Markdown rendering, persistence, events.
- Sample app requires smoke tests.
- Clear naming: `should_do_X_when_Y`.
- No meaningless or artificially padded tests.

## Tooling
- Build scripts for widget & sample.
- Lint: `npm run lint`
- Format: `npm run format`
- Test: `npm test`

## Task Execution Rules
- Each task executed on its own branch.
- Only one task per branch.
- Each task contains: goal, inputs, steps, exit criteria.
- Commit message format: `[TASK-ID] Summary`
