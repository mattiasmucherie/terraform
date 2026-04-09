---
date: 2026-04-02
topic: corp-fuzzy-search
origin: docs/ideation/2026-04-02-open-ideation.md
---

# Corp Fuzzy-Search Input

## Problem Frame

The game log form has an 80+ item grouped `<select>` for corporation. On mobile mid-game, scrolling it is slow and error-prone — players skip it entirely, leaving `corporation = null` in analytics. The DB column is already `text` with no constraint, so the select imposes friction the schema doesn't require.

## Requirements

- R1. Replace the grouped corp `<select>` with a text input that filters the known corps list as the user types (case-insensitive substring match).
- R2. Matching suggestions appear in a dropdown below the input; clicking or keyboard-selecting a suggestion fills the input and closes the dropdown.
- R3. The user may type any string and submit — freetext not in the known list is accepted as-is (no validation error).
- R4. Clearing the input (empty string) means "no corp selected" — same behavior as the current blank default option.
- R5. The input is scoped per player row, like the existing select.

## Success Criteria

- Corp field is fillable in under 3 keystrokes for any known corp.
- Freetext entries (e.g. fan-made corps) save without error.
- Corp analytics are not affected — values still land in `gameScore.corporation`.

## Scope Boundaries

- No fuzzy/Levenshtein distance matching — substring is sufficient for this list size.
- No server-side corp list validation change — server already accepts any string.
- No changes to how corp data is stored or displayed elsewhere.

## Key Decisions

- Substring match (not fuzzy): simpler, zero dependencies, good enough for ~80 known names.
- Freetext allowed: mirrors the existing `text` column semantics; enables new expansions without app updates.

## Next Steps

→ `/ce:plan` for structured implementation planning
