# Protecting users from compromised or malicious Feed servers

What can a compromised or malicious Feed server cause Xaga to request, and what
can it observe? Revisit this question as Feed fetching and article loading evolve.

[Sanitize Feed data](../backlog/bugfix/sanitize-feed-data.md) covers the values
that a Feed server sends: saving them, reading them back, and displaying them.

Feed retrieval uses GET and bounds request time and response size. Trace
redirects and the later use of article links. Distinguish demonstrated
consequences from hypothetical risks.

Private and loopback destinations are one part of that review. Consider what
changes when the user subscribes to a destination, including through OPML,
and when the server supplies a new destination.

- [Remote content fetching](../../../xaga/main/docs/architecture/security/fetching_remote_content.md)
- [Feed fetch code](../../../xaga/main/crates/xaga-core/src/persistence/feeds.rs)
