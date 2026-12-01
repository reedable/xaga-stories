# Define interaction patterns for destructive actions

## Summary

Decide when Xaga should ask for confirmation before a destructive action
and when it should act immediately and offer recovery afterward. Use a
consistent model that follows macOS conventions and fits the consequences
of each action in Xaga.

### Evidence and examples

Move to Trash is an example of acting first and offering recovery afterward.
Empty Trash permanently removes data. Repeated confirmations can become
habitual, so assess whether a prompt helps the user make a meaningful choice
in each case.

## Requirements

- Compare confirmation before acting, immediate action with Undo, and
  immediate action with Restore from Trash. Explain what each pattern
  protects, how the user recovers, and where it adds friction.
- Use concrete Xaga examples, including Move to Trash, Empty Trash, and
  annotation removal. Distinguish permanent deletion from removing a
  reference or membership.
- Check applicable macOS conventions and identify where Xaga’s context
  warrants a different pattern.
- Bring the options and trade-offs to the user for decision. After the
  decision, document the pattern, its rationale, and examples in
  `xaga/docs/conventions`.

## Remaining work

- Inventory the relevant actions and their current recovery behavior.
- Present the comparison and record the user’s decision in the conventions.
  Track any resulting UI changes separately.

## References

- [Article deletion](enhancement__article-lifecycle--deletion.md)
- [Inspector removal](enhancement__inspector--removal.md)
- [UI copy conventions](../../xaga/docs/conventions/writing_style.md#ui-copy)
- [Decision Ownership](../../xaga/docs/principles/decision_ownership.md)
