# Horus Agent Daemon

The daemon is the local control plane for Horus.

## Responsibilities

- route shell and terminal requests
- resolve provider profiles
- enforce policy checks
- record audit events
- serve memory and approval state
- expose local IPC to AGS shell windows and the terminal surface

## Linux target

The intended Linux runtime is a user-scoped service started by `systemd --user`.

Preferred transport:

- Unix domain socket at `/run/user/$UID/horus/daemon.sock`

Alternative:

- DBus bridge for desktop integrations where appropriate

## Current repo status

The repository currently contains:

- message and schema scaffolding
- mock daemon behavior in `mock-daemon.js`
- systemd and session asset templates in `deploy/linux`
