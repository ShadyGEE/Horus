# Horus Native Terminal Architecture

## Goal

Replace the browser terminal prototype with a Linux-native PTY-backed terminal surface.

## Components

- terminal UI process
- PTY service
- terminal classifier
- repair suggestion panel
- policy hooks for dangerous commands

## Data flow

1. User enters command or natural-language request.
2. Terminal classifies input locally or through daemon.
3. Safe valid commands execute in the PTY.
4. Dangerous commands route through policy/approval.
5. Failed commands produce repair context.
6. Terminal agent suggests safe next steps or rerun command.

## UI surfaces

- terminal tabs
- split panes
- repair panel
- history sidebar
- approvals inline banner

## Integration points

- daemon socket
- audit log
- memory service
- provider routing
