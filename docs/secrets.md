# Horus Secret Storage

Provider API keys must not be stored in plaintext config files.

## Linux target

Horus uses Linux Secret Service semantics via `secret-tool` as the current production-facing adapter boundary.

Implementation:

- `services/providers/secret-service.mjs`

## Behavior

- provider profiles store only `secret_ref`
- actual secret values are stored and retrieved through Secret Service
- non-Linux environments return an unavailable response rather than faking secure storage
