# Vendored libraries

Kept here, so the page runs without a build step or a network fetch from elsewhere.

- `three/`: three.js 0.186.1, the `build/three.module.js` and `build/three.core.js` files from the npm package, minified once (the package has no minified ones): 197 KB compressed where they were 420. MIT, see `three/LICENSE`.
  For a new version, take the same two files from its package and make each small with `npx esbuild@0.28.2 three.core.js --minify --format=esm --legal-comments=inline --outfile=<here>/three.core.js`, and `three.module.js` the same way.
  To look inside three.js, put the two files of the package in their place for a while.
