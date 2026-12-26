# Coffee Journal

The main conversation coordinates work. Confirm the branch and commit, inspect the relevant diff, and state any unavailable evidence. Use the supplied task description or issue as scope. Keep private planning notes out of Git.

## Delegation

Handle small requests directly. When multi-agent work is requested, delegate independent read-only questions in parallel as useful. Give each role the same revision, scope, acceptance examples and a distinct deliverable. Only one writer at a time. If a role is unavailable, report which checks were performed directly.

- cj_ba clarifies expected behaviour and open decisions.
- cj_dev assesses feasibility and implements approved changes on a separate branch.
- cj_qa independently checks the changed revision against acceptance examples.

For handoff, record the task, revision, evidence, actual test results, untested areas and remaining decisions. Resolve disagreements by reproducing the behaviour. Distinguish proposed behaviour from a confirmed defect.

## Project checks

- Preserve Traditional Chinese and English, mobile layouts, personal text and separation of coffee and matcha records.
- Use isolated fixtures and mock services only. Never use production accounts or data for tests. Rule and schema changes require explicit approval.
- After code changes run the root Node regression scripts from the repository root. Review new test dependencies first. Record each failure and rerun affected checks after fixes.

```sh
status=0
for test_file in test-*.cjs test-*.mjs; do
  node "$test_file" || status=1
done
exit "$status"
```

For UI changes also check both languages on mobile widths, preserving form state. Report browser checks separately from Node results. Leave merging and deployment to the owner unless expressly authorized.
