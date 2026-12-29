# Working with plans

Keep work in progress in [active/](active/) and finished plans in [archive/](archive/). Use a short, descriptive filename that can stay the same when the plan moves.

1. Start a plan when a change spans several steps or needs a handoff. State the goal, link the relevant issue or PR, and separate the current scope from follow-up ideas.
2. Give each step a way to tell when it is done. As work proceeds, check off completed steps and record important decisions, verification results and remaining blockers. Keep private research and transcripts out of plans.
3. Before closing the work, move lasting instructions into the appropriate documentation. Give unfinished tasks a home in another active plan or issue and link it from the original.
4. Move the finished file with `git mv plans/active/<name>.md plans/archive/` and update links to it. Archived plans describe past decisions. Check the current docs and code before reusing them.

A plan can outlive the PR that introduced it. Keep it active while it still owns unfinished work.
