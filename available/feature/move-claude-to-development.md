# Move Claude Code's directory out of `.workspace`

## Summary

`~/Development/.claude` is a symbolic link to `~/Development/.workspace/.claude`,
which holds Claude Code's settings, sign-in, sessions, and skill links. Move the
directory to `~/Development/.claude` and remove what the change to the workspace
layout left behind. This is local setup on the `reedable` account. It changes no
repository.

### Evidence and examples

- The link exists because a session cannot safely move the directory it was
  started from. `~/.zshenv` already sets `CLAUDE_CONFIG_DIR` to
  `~/Development/.claude`, so a session started since then uses the link. That
  path stays valid when the directory replaces the link.
- A session started earlier still uses the `.workspace` path. It would write to
  the old location after the move.
- Skill links in `.claude/skills` are relative, such as
  `../../../reedable/main/skills/release`. They need one `../` fewer after the
  move.
- `.claude/plugins/known_marketplaces.json` contains the old absolute path.
- Claude Code files sessions and memory by starting directory. The memory for
  `.workspace` is in `projects/-Users-reedable-Development--workspace/memory`.
  A session started in `~/Development` does not load it.
- `.agents` has already moved to `~/Development`.

## Requirements

- `~/Development/.claude` is a directory, `~/Development/.workspace/.claude` does
  not exist, and no session data is lost.
- Every link in `.claude/skills` resolves.
- `known_marketplaces.json` refers to the new path.
- The memory saved for `.workspace`, which tells the assistant to keep no other
  memory, also loads for sessions started in `~/Development`.
- The `main` and `develop` workspaces in `.workspace` list `~/Development` first.
- The merged spike's worktree, local branch, and workspace file are gone.
- A new Claude Code session opened from the `main` workspace reports
  `~/Development` as its working directory, is signed in, and lists
  `gather-requirements`.

## Out of scope

- Moving or deleting the rest of `.workspace`: workspace files, `bin/preview`,
  and `screenshots`.
- The other AI assistant accounts on this machine.

## Remaining work

Run these steps in a session opened on the `~/Development` folder, after VS Code
and every earlier Claude Code session have been quit.

1. Confirm that `CLAUDE_CONFIG_DIR` is `/Users/reedable/Development/.claude` and
   the working directory is `/Users/reedable/Development`. Check for other
   running Claude Code processes and ask the user to close any that remain. Stop
   if either path is different.
2. In a single command, remove the link `~/Development/.claude`, move
   `~/Development/.workspace/.claude` to `~/Development/.claude`, and remove one
   `../` from each relative link in `.claude/skills`. Use `rm` without `-r` on
   the link, and only after confirming that it is a link.
3. Replace the old path in `.claude/plugins/known_marketplaces.json`.
4. Copy the memory directory named above to
   `projects/-Users-reedable-Development/memory`. If that directory already has
   files, ask the user how to combine them.
5. Regenerate the two workspaces from `~/Development/reedable/main`:

   ```sh
   for branch in main develop; do
     python3 skills/open-in-vscode-workspace/scripts/sync_workspace.py \
       --root ~/Development --branch "$branch" --no-open
   done
   ```

6. In `~/Development/reedable`, confirm that the `spike/development-workspace-root`
   worktree is clean and its branch is merged into `origin/main`. Remove the
   worktree and the local branch. Remove
   `.workspace/spike/development-workspace-root.code-workspace` and the empty
   `.workspace/spike` directory.
7. Confirm that `.workspace/.claude` was not created again. Ask the user to open
   the `main` workspace and check the last requirement there.
8. Delete `~/.zshenv.before-move`, the backup of `~/.zshenv`, then close this
   story.

## References

- [Start AI assistant sessions in ~/Development](https://github.com/reedable/reedable/pull/40)
- [Claude Code setup guide](https://github.com/reedable/reedable/blob/main/docs/onboarding/6__ai-assistant-provisioning--claude-code.md)
- [Open in VS Code workspace](https://github.com/reedable/reedable/blob/main/skills/open-in-vscode-workspace/SKILL.md)
