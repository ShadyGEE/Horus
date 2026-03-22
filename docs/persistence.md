# Horus Persistence

Horus now includes a SQLite-backed persistence layer for production-oriented local state.

## Backed tables

- `settings`
- `approvals`
- `notifications`
- `memories`
- `audit_log`
- `provider_profiles`
- `provider_routing`

## Runtime path

- Linux default: `~/.local/share/horus/horus.db`
- Override with `HORUS_DB_PATH`

## Current behavior

The daemon now reads approvals, memory, notifications, audit entries, and provider routing from SQLite instead of keeping them only in memory.
