# Daemon IPC Contract

## Transport

- Unix domain socket
- JSON envelope messages
- request/response and event stream support

## Planned socket path

```text
/run/user/$UID/horus/daemon.sock
```

## Core requests

- `shell.context.request`
- `shell.action.propose`
- `shell.action.execute`
- `shell.approvals.list`
- `shell.notifications.list`
- `terminal.classify`
- `terminal.repair.request`
- `provider.status`
- `provider.validate`
- `memory.list`
- `audit.append`

## Example

```json
{
  "id": "msg_001",
  "type": "shell.context.request",
  "source": "shell",
  "target": "agent-daemon",
  "timestamp": "2026-03-22T12:00:00Z",
  "payload": {
    "level": "level0"
  }
}
```
