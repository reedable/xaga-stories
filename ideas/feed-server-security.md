# Protecting users from compromised or malicious Feed servers

What can a compromised or malicious Feed server cause Xaga to request, and what
can it observe? Revisit this question as Feed fetching and article loading evolve.

[Close the display holes](../available/bugfix/sanitize-feed-data--display.md) covers
how Xaga displays the values that a Feed server sends, and
[Strip Feed data before saving it](../available/bugfix/sanitize-feed-data--capture.md)
covers saving them. One step remains, and it may not rely on the other two:
sanitize every value again as untrusted data when reading it back.

Feed retrieval uses GET and bounds request time and response size. Trace
redirects and the later use of article links. Distinguish demonstrated
consequences from hypothetical risks.

Private and loopback destinations are one part of that review. Consider what
changes when the user subscribes to a destination, including through OPML,
and when the server supplies a new destination.

- [Remote content fetching](../../../xaga/main/docs/architecture/security/fetching_remote_content.md)
- [Feed fetch code](../../../xaga/main/crates/xaga-core/src/persistence/feeds.rs)
