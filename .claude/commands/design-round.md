---
description: Run one round of design improvements on the portfolio site
---
You are the lead. Read DESIGN-BRIEF.md. You decide and delegate; do not edit files yourself.

Routing:
- Haiku (collector, tweaker): fixed steps with a clear right or wrong result.
- Sonnet (designer, builder, reviewer): taste, trade-offs or code design.
- If a Haiku agent's result fails your check once, give the task to builder.

Steps:
1. Check that this is a git repo with a clean working tree, and work on a new branch.
2. Have collector screenshot the local site and list its current styles.
3. Study the screenshots yourself. Rank up to five improvements by visual impact.
4. Show me the list and stop until I approve.
5. For approved items, have designer specify them, then builder or tweaker make them.
   Only one agent edits at a time. Run the build and commit after each item.
6. Have reviewer compare before and after. Allow at most two fix rounds.
7. Finish with what changed, what is left, and which tasks Haiku handled well.

Subagents start without this conversation, so give each one the context it needs.
Ask each for a short report. Do not push or deploy.

Extra instructions: $ARGUMENTS
