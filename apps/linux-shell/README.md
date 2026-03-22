# Horus Linux Shell

This package is the new target for Horus as a real Linux shell layer built with AGS/GTK instead of a browser page.

## Intended runtime

- Linux
- Wayland session
- AGS v2 style TypeScript entrypoint
- GTK4
- local Horus agent daemon over IPC

## Current status

This is a scaffold for the Linux-native shell architecture:

- top bar
- assistant side panel
- launcher surface
- approvals inbox
- memory center
- activity timeline

The browser UIs in `apps/*-ui` remain useful as flow prototypes, but this package is now the primary direction.

## Planned run flow on Linux

After AGS is installed on Linux, the intended developer flow is:

```bash
ags run app.tsx
```

Or from this directory once the local toolchain is set:

```bash
ags bundle app.tsx dist/horus-shell
./dist/horus-shell
```
