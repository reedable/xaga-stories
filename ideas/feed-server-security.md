# Protecting users from compromised or malicious Feed servers

What can a compromised or malicious Feed server cause Xaga to request, and what
can it observe? Revisit this question as Feed fetching and article loading evolve.

[Close the display holes](../available/bugfix/close-feed-display-holes.md) covers
how Xaga displays the values that a Feed server sends. Two steps remain for the
same values, and neither may rely on the other or on the display:

- Strip every value of potential dangers before saving it to `.atom` or `.md`.
  Today only the Feed description is stripped, and raw article content is saved
  without being used. The security documents say that ingestion keeps the supplied
  summary HTML, so they change with this.
- Sanitize every value again as untrusted data when reading it back.

Feed retrieval uses GET and bounds request time and response size. Trace
redirects and the later use of article links. Distinguish demonstrated
consequences from hypothetical risks.

Private and loopback destinations are one part of that review. Consider what
changes when the user subscribes to a destination, including through OPML,
and when the server supplies a new destination.

- [Remote content fetching](../../../xaga/main/docs/architecture/security/fetching_remote_content.md)
- [Feed fetch code](../../../xaga/main/crates/xaga-core/src/persistence/feeds.rs)
