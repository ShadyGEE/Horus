# PTY Service

The PTY service is the native terminal execution layer for Horus.

## Linux target responsibilities

- spawn shells in PTYs
- stream stdout/stderr
- capture exit codes
- provide repair context to the terminal agent
- enforce danger classification before execution when needed

## Near-term plan

1. implement a standalone PTY service process
2. expose IPC to the terminal surface and daemon
3. support split panes, tabs, and repair flow hooks

## Prototype note

The browser terminal remains a behavioral reference only and should eventually be replaced by a native Linux terminal surface.
