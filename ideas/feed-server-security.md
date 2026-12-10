# Protecting users from compromised or malicious Feed servers

Are Xaga’s protections adequate when a Feed server is compromised or
malicious? Revisit this question as Feed fetching, parsing, and article
loading evolve.

Xaga uses several layers for publisher pages. The article loader keeps
publisher content away from general app IPC, with narrow capture callbacks.
Readability extracts the article, DOMPurify sanitizes it before Markdown
conversion, and the reader sanitizes again after rendering Markdown to HTML.
The planned article processor moves capture processing out of the main window.
Use this as a point of comparison when examining Feed handling.

Start with what a Feed server can cause Xaga to do and what it can observe.
Feed retrieval already uses GET and bounds request time and response size.
Verify the request method across the fetch path, then trace redirects, XML
parsing, persistence, summary rendering, and later use of article links.
Distinguish demonstrated consequences from hypothetical risks.

Private and loopback destinations are one part of that review. Consider what
changes when the user subscribes to a destination, including through OPML,
and when the server supplies a new destination.

- [Remote content fetching](../../../xaga/main/docs/architecture/security/fetching_remote_content.md)
- [Remote content handling](../../../xaga/main/docs/architecture/security/handling_remote_content.md)
- [Feed fetch code](../../../xaga/main/crates/xaga-core/src/persistence/feeds.rs)
