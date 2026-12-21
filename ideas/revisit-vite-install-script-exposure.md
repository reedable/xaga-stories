# Revisit Vite if install-script exposure persists

Xaga's npm install warns about lifecycle scripts for Vite's optional macOS
dependency `fsevents` and Xaga's direct development dependency `esbuild`.
Revisit the frontend toolchain if supported Vite releases continue to bring
in a dependency with an install script. The concern is dependency code
execution during installation.

Evaluate the two dependencies separately. Xaga uses esbuild directly to
bundle the native SVG WebKit test fixture, so replacing Vite alone leaves
that dependency in place.

Keeping Vite avoids migrating the development server and build setup.
Replacing it could reduce lifecycle-script exposure if the replacement's
resolved dependency tree supports that goal. Compare the actual install
scripts and the effort required to preserve development, production builds,
browser tests, and the native fixture. The review date and toolchain choice
remain open.
