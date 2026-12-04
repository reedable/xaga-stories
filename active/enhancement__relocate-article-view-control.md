# Relocate the Reader and Summary control

## Summary

Move the current article’s Reader and Summary selector beside Reload in the
article toolbar so the article can start higher in the reading pane.

### Evidence and examples

With the CleanYourTV article open in Reader, the current **Article view**
dropdown spans the reading pane between the address bar and the article headline.

## Requirements

- Use a single compact selector beside Reload and remove the dedicated row. Keep the control reachable at narrow and wide reading-pane widths
  without clipping the address field or existing toolbar actions.
- Show the active mode and let readers select either **Reader** or **Summary**
  by mouse or keyboard. Expose the control’s accessible name and selected mode,
  and keep keyboard focus visible while changing modes.
- Show the control when the current article supports both views, following
  the existing eligibility rules for PDFs, blocked articles, empty selections,
  and unresolved view preferences.
- Keep the selection scoped to the current article and opening feed context.
  When opening another article or opening through a different feed, apply that
  context’s feed preference or the global default. Preserve Reader and Summary
  loading behavior, including the prompt when there is no saved summary.
- Verify switching both ways, default and override behavior, keyboard operation,
  and narrow-pane layout. Update the browser workflow coverage and user guide
  for the relocated control.

## References

- [Article view and override state](https://github.com/reedable/xaga/blob/main/src/components/content/EntityView.tsx)
- [Article toolbar](https://github.com/reedable/xaga/blob/main/src/components/content/Toolbar.tsx)
- [Browser coverage for article-view preferences](https://github.com/reedable/xaga/blob/main/e2e/feed-article-view.spec.ts)
- [User guide](https://github.com/reedable/xaga/blob/main/docs/user_guide.md)
