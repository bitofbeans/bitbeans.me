# GitHub Issues

Track issues and specs in `bitofbeans/bitbeans.me`. Use `gh` from the repository root when working from the command line. Verify the target repository before the first write if working from a fork.

- When a skill asks to publish to the tracker, create a GitHub issue. Pass multiline descriptions with `gh issue create --body-file`.
- When a skill asks for a ticket, read the issue body, labels, and comments. Use `gh issue list` with state or label filters to find related work.
- Use GitHub sub-issues for parent and child tickets and native issue dependencies for blockers. If those features are unavailable, use `Part of #<parent>` and `Blocked by: #<issue>` in the child body. A ticket is ready when all its blockers are closed.
- Use GitHub's issue comments, labels, and assignees to record updates. When closing a ticket with an explanation, post it as a comment.

## Pull requests as a triage surface

**PRs as a request surface: no.**

## Wayfinding

Use an issue labeled `wayfinder:map` for the map. Link tickets as sub-issues and label them `wayfinder:research`, `wayfinder:prototype`, `wayfinder:grilling`, or `wayfinder:task`. Pick the first open, unassigned ticket in map order with no open blockers. Assign it to yourself before working on it. Record the outcome on the ticket, close it, and link the decision from the map.
