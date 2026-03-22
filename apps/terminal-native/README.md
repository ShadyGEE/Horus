# Horus Native Terminal

This directory is reserved for the Linux-native terminal surface that will replace the browser terminal prototype.

## Intended feature set

- PTY-backed shell execution
- tab and split pane support
- command classification pipeline
- natural-language fallback
- failed-command repair flow
- approvals for dangerous commands

## Preferred stack

- GTK4 front-end
- local IPC to Horus daemon and PTY service

## Initial implementation plan

1. shell process + PTY session manager
2. terminal buffer model
3. command classifier hooks
4. repair panel and rerun flow
