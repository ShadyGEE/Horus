# Horus Daemon Runtime

## Current prototype

Horus now includes a runnable daemon prototype using JSON-line IPC over a local socket.

## Scripts

Start the daemon:

```bash
node services/agent-daemon/server.mjs
```

Ping the daemon:

```bash
node services/agent-daemon/client.mjs health.ping
```

Request shell context:

```bash
node services/agent-daemon/client.mjs shell.context.request '{"level":"level0"}'
```

## Socket behavior

- Linux target: Unix domain socket at `/run/user/$UID/horus/daemon.sock`
- Windows fallback for local development: named pipe `\\\\.\\pipe\\horus-agent-daemon`

## Current supported requests

- `health.ping`
- `shell.context.request`
- `shell.approvals.list`
- `shell.notifications.list`
- `shell.action.propose`
- `provider.status`
- `persistence.status`
- `memory.list`
- `audit.list`
