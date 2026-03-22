# IPC Contracts

Horus uses JSON message envelopes between UIs and daemon services.

## Envelope

```json
{
  "id": "msg_001",
  "source": "terminal-ui",
  "target": "agent-daemon",
  "type": "terminal.classify",
  "timestamp": "2026-03-22T12:00:00Z",
  "payload": {}
}
```

## Core message families

- `shell.context.request`
- `shell.action.propose`
- `shell.action.execute`
- `terminal.classify`
- `terminal.repair.request`
- `provider.validate`
- `provider.resolve`
- `policy.evaluate`
- `memory.list`
- `memory.upsert`
- `audit.append`

The canonical machine-readable schema lives in `packages/ipc-contracts/ipc.schema.json`.
