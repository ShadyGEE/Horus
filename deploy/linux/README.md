# Linux Deployment Assets

This directory contains packaging and session assets for Horus on Linux.

## Included

- `systemd/horus-daemon.service`
- `systemd/horus-shell.service`
- `autostart/horus-shell.desktop`
- `config/horus.env.example`

## Intended installation path

- shell binary: `~/.local/bin/horus-shell`
- daemon binary: `~/.local/bin/horus-daemon`
- runtime dir: `/run/user/$UID/horus`

## Notes

These are templates for the upcoming Linux-native implementation. Exact `ExecStart` values may change once the shell and daemon are bundled.
