## Application architecture
- Preserve the imported GitSkin Studio editor, scene compilers, and marketplace presentation while using TanStack Start routes; Next.js runtime APIs are not supported by the host.
- Store skins, editor drafts, and unlock orders in the server store (`src/lib/store.server.ts`); never persist app records in the filesystem or browser storage.
- Keep public SVG render and GitHub profile URLs stable, and validate authentication and ownership on every write endpoint.

- Use the shared contribution-city SVG renderer in both scene and block compilers so editor, marketplace and export city artwork stays consistent.
