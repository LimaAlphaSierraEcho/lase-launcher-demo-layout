# Layout Custom for Lase Launcher
---

## Compilation instructions

### Install deps

```bash
pnpm install
```

### Build the layout into a standalone JS file

Compile JS file with all the components and CSS injected into it. This file can be used directly in the Lase Launcher
application.

```bash
pnpm build
```

Files will be generated in `dist/` :

- `dist/custom-layout.iife.js` (Format IIFE, with CSS injected)
- `dist/custom-layout.umd.js` (UMD format)

### Serve the layout with CORS headers (for development)

For development purposes, you can serve the layout with CORS headers using a simple Node.js server. This allows you to
test the layout in the Lase Launcher application without needing to build and copy files each time.

```bash
pnpm serve
```

> The layout will be accessible at :
`http://localhost:5174/custom-layout.iife.js`
