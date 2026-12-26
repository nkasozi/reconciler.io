# Agent and contributor rules

The single source of truth for how code in this repository is written. `CLAUDE.md` and
`.github/copilot-instructions.md` point here. `npm run lint` and `src/lib/architecture.test.ts`
enforce the rules marked **(enforced)**.

## Architecture: ports and adapters

| Folder                | Holds                                                                                  | May import              |
| --------------------- | -------------------------------------------------------------------------------------- | ----------------------- |
| `src/lib/engine`      | Pure reconciliation logic: parsing, planning, matching, explanations, reports          | engine, port types      |
| `src/lib/ports`       | Contracts: matching engine, repository, file reader, workbook writer                   | engine types            |
| `src/lib/application` | Use cases built on the engine and ports                                                | engine, ports           |
| `src/lib/adapters`    | Dexie storage, web worker, file readers, xlsx writer. All IndexedDB goes through Dexie | anything but components |
| `src/lib/components`  | UI. Adapters are passed in, never imported                                             | engine, ports           |
| `src/routes`          | Composition root: builds adapters and passes them to components                        | anything                |

Layering is **(enforced)**.

## Readable code

- **Format with Prettier (enforced).** Never squeeze statements or fields together, or delete useful
  blank lines, to get under a size limit. Split the file instead.
- **Files stay under 250 lines (enforced);** aim for 200. A file near the limit is split by
  responsibility into files named for their job.
- **Functions stay under 50 lines (enforced);** aim for 40. A top-level function reads as a list of
  named steps, with the detail in the helpers below it.
- **One property per line** in any object with more than one property that spans lines, tests included.
- **Group statements by purpose** (validate, prepare, do, return) with one blank line between groups.
  Keep an operation and its error check together.
- **Flat control flow (enforced).** Guard clauses and early returns. No `else` after a return, no
  nested ternaries, at most two nested blocks.
- **`switch` for one discriminator.** Keep simple guards as `if`. Never write `switch (true)` to
  disguise unrelated conditions; use guard clauses.
- **Name every compound condition.** Extract it to a boolean called `is…`, `has…`, `can…`, `should…`
  or `exceeds…` that states the decision. Simple null checks stay inline.
- **Name repeated or meaningful literals** as constants, at the narrowest useful scope. Skip one-off
  messages and obvious values.
- **Name non-trivial callbacks.** Templates call functions; they do not contain logic. An inline
  arrow may forward one argument, nothing more.
- **More than four parameters becomes a typed options object (enforced).**
- **Spell names out.** `amountTolerance`, not `amtTol`. Include units: `delayInMilliseconds`.
- **Comments explain why:** intent, assumptions, units, edge cases, browser quirks. Never restate the
  code. Update or delete them with the code they describe.

## Types and errors

- Closed sets of states are string-literal unions, handled with exhaustive `switch`.
- No `any` and no `!` assertions **(enforced)**. Make absence explicit with `null` and narrow it.
- Functions return a value: a result, or a boolean saying whether anything happened.
- Fail visibly. A failed primary path is reported to the person and logged; never silently replaced
  by a default.
- Prefer small pure functions that take state and return new state. Only the owner of the state
  assigns it.

## No avoidable waste

Ask what runs when idle, on every keystroke, and on large files. Avoid polling, repeated scans,
duplicate engine requests and unbounded storage. Report waste you find, even outside the task.

## Logs

Log before and after meaningful work, and why something was skipped or failed, with a
`[moduleName]` prefix. Never log the contents of someone's files.

## Changing code

- Readability work preserves behaviour: signatures, saved-data formats, URLs, wording, ordering.
  Fix defects as separate, stated changes.
- Remove dead code deliberately. Do not keep unused helpers in case they are useful later.
- Dragging always has a click and keyboard alternative, and every change can be undone.
- Phones first: check 375px wide with no sideways page scroll.

## Before saying it is done

Run all of these and report the real results:

```bash
npm run lint
npm run check
npm run test:unit -- --run
npm run build
npm run test:e2e
```
