# Horus

Horus is the project workspace for a bootstrap implementation of **Aegis OS**, based on `Aegis_OS_SPEC_v2.md`.

The project is now targeting a Linux-native shell layer built with **AGS/GTK**. The browser-served apps remain as interaction prototypes, but they are no longer the intended final surface.

This first delivery includes:

- repo skeleton aligned to the spec
- architecture and subsystem docs
- provider configuration and setup wizard schema
- AGS/GTK Linux shell scaffold
- shell UI prototype
- terminal UI prototype
- settings and AI provider management prototype
- mock daemon, policy, memory, and IPC contracts
- demo shell action, terminal AI fallback, and failed-command repair flow

## Prototype shape

The current implementation is a no-build static prototype so it can be inspected immediately in environments without Node, Python, or Rust installed.

For the current browser-served prototype, run the workspace with:

```powershell
node scripts/dev-server.mjs
```

Or, once a fresh terminal picks up PATH correctly:

```powershell
npm run dev
```

Then open:

- `/`
- `apps/shell-ui/index.html`
- `apps/terminal-ui/index.html`
- `apps/settings-ui/index.html`

## Linux-native target

The primary shell target is now:

- `apps/linux-shell/app.tsx`

Supporting docs:

- `docs/linux-shell-architecture.md`
- `docs/linux-install.md`
- `docs/daemon-runtime.md`

Validate the Linux shell scaffold with:

```powershell
node scripts/verify-linux-shell.mjs
```

Run the daemon prototype with:

```powershell
node services/agent-daemon/server.mjs
```

## Notes

- Secrets are modeled as `secret_ref` values only. The prototype does not store raw keys.
- Provider validation is simulated in the UI and daemon mock.
- The terminal pipeline includes classification, safety warning, AI fallback, and repair suggestion behavior.
- The shell UI includes memory, approvals, activity, context levels, and one demo action flow.
- The AGS shell scaffold is intended to become the real Linux-facing shell surface.
