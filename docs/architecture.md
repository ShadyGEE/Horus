# Horus / Aegis OS Architecture

## Intent

Horus is a bootstrap implementation of Aegis OS: an AI-native operating layer with a shell-facing assistant, a terminal-facing assistant, explicit safety approvals, and inspectable local state.

## System layout

```text
[Shell UI] ----------\
[Terminal UI] ------- > [Agent Daemon] -> [Policy Service]
[Settings UI] -------/        |            [Memory Service]
                              |            [Audit Log]
                              \----------> [Model Adapter]
                                           [Tool Registry]
                                           [PTY Service]
```

## Prototype choices

The spec recommends Tauri + React + TypeScript with Rust services. This bootstrap keeps the same logical boundaries but implements them as static UI prototypes and JavaScript service mocks so the repo can be inspected immediately without external tooling.

## Component responsibilities

### Apps

- `apps/shell-ui`: desktop shell, assistant rail, approvals, memory, timeline
- `apps/terminal-ui`: terminal surface, classification, AI fallback, repair workflow
- `apps/settings-ui`: first-run AI Provider Setup and ongoing provider management

### Services

- `services/agent-daemon`: planner/router, shell/terminal agent entrypoints, provider resolution
- `services/pty-service`: command execution and repair simulation contract
- `services/policy-service`: danger classification and approval policy
- `services/memory-service`: memory schema and retention rules

### Packages

- `packages/ipc-contracts`: message contracts between apps and services
- `packages/model-adapter`: generic provider profile schema
- `packages/audit-log`: action/event log schema
- `packages/terminal-core`: terminal classifier and repair response types
- `packages/shell-core`: shell context levels and demo actions
- `packages/tool-registry`: declarative tool definitions
- `packages/linux-integration`: integration placeholders for libsecret, DBus, screenshots, clipboard

## Data flow

1. UI emits intent via IPC contract.
2. Agent daemon routes request to shell or terminal agent.
3. Policy service evaluates risk and approval requirements.
4. Model adapter resolves provider profile and validation state.
5. Tool registry/tool executor performs allowed action or returns proposal.
6. Audit logger records request, approvals, and result.
7. Memory service optionally persists durable learnings with source metadata.

## Migration path

The directory boundaries are designed so each prototype area can later be replaced with React/Tauri apps, Rust or Python services, and generated shared schemas.
