# Linux Install Plan

## Current target

Horus is transitioning toward an AGS/GTK Linux shell. The repository now includes `apps/linux-shell` as the primary shell target, but full Linux runtime packaging is not finished yet.

## Expected Linux dependencies

From the AGS documentation, Linux development typically requires:

- AGS
- GJS
- GTK
- TypeScript
- npm
- layer-shell related GTK libraries

Exact package names vary by distribution.

## Developer flow target

```bash
cd apps/linux-shell
ags run app.tsx
```

## Production flow target

1. bundle shell with `ags bundle`
2. install daemon as user service
3. install desktop/session autostart entry
4. connect to system integrations like notifications, clipboard, screenshots, and workspace metadata

## Deployment assets in repo

- `deploy/linux/systemd/horus-daemon.service`
- `deploy/linux/systemd/horus-shell.service`
- `deploy/linux/autostart/horus-shell.desktop`
- `deploy/linux/config/horus.env.example`

## Important note

This repo can be prepared on Windows, but the actual AGS shell can only run on Linux with the required GTK/GJS stack installed.
