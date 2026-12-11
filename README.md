# Xaga stories

Browse [ideas](ideas/), [backlog](backlog/), [deferred](deferred/),
[available](available/), and [active](active/).

## Repository workflow

Follow the [contributing guide](CONTRIBUTING.md) for how changes reach this
repository.

## Story completion

Every task that changes the library storage model must explicitly require a
minor-version increment while the app remains at major version 0.

Follow the [Xaga completion gate](https://github.com/reedable/xaga/blob/main/docs/development/verification.md#completion-gate),
including its formatting requirements, after the final edits. Keep the story
active until all implementation pull requests have merged and required
verification has passed. Delete the completed story file and push the deletion
to `origin/main`.
