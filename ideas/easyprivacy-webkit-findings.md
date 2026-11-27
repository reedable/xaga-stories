# EasyPrivacy in the macOS article loader

The native Xaga loader fixture verified that WebKit content rules can block
EasyPrivacy matches while preserving article capture. With blocking enabled,
the server received neither the direct tracker request nor the matching
subresource redirect destination. With blocking disabled, each arrived once.
The redirect's first hop and an ordinary same-host script arrived in both
states. Both runs returned the expected HTML through Xaga's capture IPC and
passed the cleanup assertions.

A standalone WebKit fixture also verified child-frame blocking and interaction
with the separate image policy. A top-document exception restored matching
top-level navigations while preserving subresource and frame blocking. A
publisher- and script-specific exception restored a request that the
corresponding third-party block otherwise suppressed.

The broader prototype compiled 55,479 blocking candidates and 772 of 859
exceptions. It omitted 425 blocking patterns, 73 blocking modifier cases,
43 cosmetic or scriptlet entries, and 87 exceptions. These counts measure
translator syntax coverage. Matching equivalence and real-site breakage remain
unmeasured. The prototype demonstrated why a production converter must omit
blocking rules whose applicable exceptions it cannot preserve.

The experiment used the [official EasyPrivacy snapshot](https://easylist.to/easylist/easyprivacy.txt),
version `202611271250`, upstream commit
`88a7b7f2f43bfc969a7cdcb827a8c710e0ec6f83`, and SHA-256
`5f092646518a6df45bf0081b6d43041531a855ea47ea00b4515be28263b5fb41`.
The review traced 39 publisher-marked sections to the pinned upstream sources
and found no file-specific license notices. No third-party converter code was
used. The distribution plan uses the upstream CC BY-SA option with attribution
to the EasyList authors, a license notice, and a description of any changes.
[EasyList repository licenses](https://easylist.to/pages/licence.html)

The integration fixture used macOS 27.2.1 and temporary instrumentation on
Xaga based on `9bcf1ee`. It ran with publisher JavaScript allowed and image
acquisition disabled. Favicon readback and image recovery with EasyPrivacy
installed still need verification during integration. The baseline lifecycle
suite also encountered a missing favicon in a concurrent capture before rules
were injected. The cause was unverified.
