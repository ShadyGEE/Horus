# Horus Linux Shell Architecture

## Direction

Horus is now targeting an AGS/GTK shell running as a Linux desktop layer rather than a browser-served interface.

This keeps the product aligned with the original spec:

- shell agent integrated into the desktop surface
- terminal agent integrated into a native terminal
- explicit policy and approvals
- inspectable memory, logs, and provider configuration

## Why AGS/GTK

Based on the current AGS documentation, AGS provides:

- TypeScript entrypoints such as `app.tsx`
- GTK4-based window composition
- a CLI run flow with `ags run`
- a practical path to building shell surfaces on Wayland without building a compositor first

This makes AGS a good MVP target for Horus as an OS-adjacent shell layer.

## Planned split

### `apps/linux-shell`

Responsible for:

- top bar
- launcher
- assistant side panel
- approvals inbox
- memory center
- activity timeline
- quick overlays

### `services/agent-daemon`

Responsible for:

- planner/router
- shell agent entrypoint
- terminal agent entrypoint
- provider resolution
- policy hooks
- audit events
- Unix socket IPC endpoint

### `apps/terminal-ui`

This should eventually be replaced by a native PTY-backed Linux terminal app or embedded terminal surface. The current browser version remains a behavioral prototype only.

### `apps/terminal-native`

This is the reserved location for the GTK/PTTY-backed terminal implementation.

## Linux runtime path

1. User logs into a Wayland session.
2. Horus shell starts via session autostart or compositor config.
3. Horus agent daemon starts as a user service.
4. Shell windows attach through GTK layer-shell behavior.
5. Terminal and shell surfaces communicate with the daemon over local IPC.

## Current shell-daemon bridge

The AGS shell client in `apps/linux-shell/src/ipc/client.ts` now calls the live daemon through the Node IPC client script, with daemon responses feeding the bar, side panel, launcher, and notifications surfaces.

## Packaging target

Near-term:

- source checkout + `ags run`

Next:

- bundled shell artifact via `ags bundle`
- daemon package
- user service + desktop autostart entries
