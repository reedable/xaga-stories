# Xaga stories

Browse [ideas](ideas/), [backlog](backlog/), [deferred](deferred/),
[available](available/), and [active](active/).

## Repository workflow

Run story commands from `xaga-stories/main/`. Commit story and idea changes
directly to `main` and push them to `origin/main`.

For Xaga implementation, the base ref is `origin/main` and pull requests
target `main`. The bare repository is at `xaga/.git`, its linked main checkout
is `xaga/main/`, and the worktree base is `xaga/`.

## Story completion

Every task that changes the library storage model must explicitly require a
minor-version increment while the app remains at major version 0.

Follow the [Xaga completion gate](https://github.com/reedable/xaga/blob/main/docs/development/verification.md#completion-gate),
including its formatting requirements, after the final edits. Keep the story
active until all implementation pull requests have merged and required
verification has passed. Delete the completed story file and push the deletion
to `origin/main`.
