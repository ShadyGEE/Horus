# AI Provider Configuration

## Modes

- shared: both shell and terminal resolve to the same provider profile
- separate: shell and terminal resolve independently

## Secure storage

Provider settings store only provider metadata plus `secret_ref`. Raw API keys must live in OS secret storage, not plaintext settings files.

## Validation

Validation should attempt:

- key shape checks
- endpoint reachability
- model existence/listing when supported
- lightweight test request
