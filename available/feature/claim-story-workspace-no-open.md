# Claim story: create the workspace file without opening it

## Summary

Change the `claim-story-for-implementation` skill so claiming a story still
creates the story's VS Code workspace file but no longer opens it. Opening the
workspace stays available by explicit request through
`open-in-vscode-workspace`.

### Evidence and examples

Step 5 of `skills/implementation/steps/claim-story-for-implementation/SKILL.md`
in the `reedable` repository runs `open-in-vscode-workspace` for each new
branch. That skill runs `scripts/sync_workspace.py`, which launches VS Code
unless `--no-open` is passed.

## Requirements

- After step 4 verifies the worktrees, claiming a story creates or rescans the
  workspace file for each new branch name. It passes `--no-open`, so VS Code is
  neither launched nor focused.
- Keep passing `--story` when the story file exists, so the workspace file
  records it.
- The claim report names the workspace file path and states that it was not
  opened.
- A failure to create the workspace file is reported and does not stop the
  claim, as today.
- `open-in-vscode-workspace` keeps opening by default when invoked directly.
  Its script and behavior do not change.

## Out of scope

- Changing `open-in-vscode-workspace` or `sync_workspace.py`.
- Changing claim steps 1–4.

## References

- `skills/implementation/steps/claim-story-for-implementation/SKILL.md` (`reedable` repository)
- `skills/open-in-vscode-workspace/SKILL.md` and `scripts/sync_workspace.py` (`reedable` repository)
- `skills/implementation/implement/SKILL.md`, which claims through this skill
