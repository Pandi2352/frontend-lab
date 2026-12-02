# Experience & Leadership

Questions 150–157. How you work as an experienced developer: incidents, decisions, estimates, quality and people. Answer with real stories (situation, task, action, result) and what you learned.

> Interviewers listen for ownership, trade-off thinking, communication and learning — not for a perfect story.

## Summary

| # | Question |
| --- | --- |
| 150 | [Tell me about a hard production bug you fixed.](#150-tell-me-about-a-hard-production-bug-you-fixed) |
| 151 | [How do you handle a production incident in the frontend?](#151-how-do-you-handle-a-production-incident-in-the-frontend) |
| 152 | [How do you handle disagreement about a technical decision?](#152-how-do-you-handle-disagreement-about-a-technical-decision) |
| 153 | [How do you estimate frontend work?](#153-how-do-you-estimate-frontend-work) |
| 154 | [How do you choose a new library or tool for the team?](#154-how-do-you-choose-a-new-library-or-tool-for-the-team) |
| 155 | [How do you mentor junior developers?](#155-how-do-you-mentor-junior-developers) |
| 156 | [How do you work with designers and product managers?](#156-how-do-you-work-with-designers-and-product-managers) |
| 157 | [How do you improve quality in a codebase you joined?](#157-how-do-you-improve-quality-in-a-codebase-you-joined) |

## Questions

### 150. Tell me about a hard production bug you fixed.

Pick one with real impact. Explain how you noticed it (monitoring, users), how you limited the damage (rollback, feature flag), how you found the root cause (reproduction, logs, bisecting), the fix, and what you changed so it can't happen again (test, alert, guard, process).

### 151. How do you handle a production incident in the frontend?

Stabilize first: roll back or turn off the feature flag, communicate status to the team and users. Then investigate with error tracking, release diffs and logs, fix forward with a test, and write a blameless post-mortem with action items (monitoring gaps, missing tests, deploy safety).

### 152. How do you handle disagreement about a technical decision?

Clarify the goal and constraints, compare options with evidence (prototype, measurements, examples), write the trade-offs down (short decision record), listen to the other side's risks, decide with the owner, and commit fully once decided. Revisit with data if assumptions prove wrong.

### 153. How do you estimate frontend work?

Break it into small pieces (screens, states, API integration, edge cases, tests, accessibility), include unknowns explicitly (spikes for risky parts), give ranges rather than single numbers, flag dependencies (design, API), and re-estimate as you learn. Track actuals to improve.

### 154. How do you choose a new library or tool for the team?

Define the problem first; check whether existing tools solve it; evaluate options on maintenance, community, bundle size, accessibility, TypeScript support, license and exit cost; build a small prototype in your real codebase; get team input; document the decision and a migration path.

### 155. How do you mentor junior developers?

Pair on real tasks, give context ("why", not just "what"), review code with explanations and links, let them own features with a safety net, create guides and examples for recurring patterns, and give regular, specific feedback. Grow them toward independent decisions, not dependence on you.

### 156. How do you work with designers and product managers?

Get involved early: review designs for states (loading, empty, error), responsiveness, accessibility and feasibility; propose simpler alternatives when cost is high; agree on a component system and tokens; demo early and often; and turn feedback into small iterations.

### 157. How do you improve quality in a codebase you joined?

Learn first (read code, metrics, incidents), then add safety nets: CI checks, types, linting, tests around risky areas, error monitoring. Fix the most painful problems with the team's agreement, document conventions, and make the right way the easy way (templates, generators, shared components).
