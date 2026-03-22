# Aegis OS — Codex Implementation Spec

## Overview
Aegis OS is a Linux-first AI-native desktop shell with two embedded AI agents:
- **Shell Agent**: integrated into the desktop shell, aware of approved desktop context.
- **Terminal Agent**: integrated into the terminal, handling natural-language fallback and command-error repair.

The product should feel like an operating layer, not a chatbot window.

## Core Experience
- The desktop understands what the user is doing.
- The terminal accepts commands and natural language.
- AI helps without hijacking control.
- Risky actions always require approval.
- The user can inspect memory, permissions, logs, and actions.

## Primary Components
1. **Shell UI**
   - top bar / status area
   - launcher / app search
   - notifications center
   - workspace/task switching
   - AI side panel
   - command palette
   - approvals inbox
   - memory center
   - activity timeline

2. **Terminal UI**
   - tabs and split panes
   - PTY-backed execution
   - history and scrollback
   - command classification pipeline
   - AI fallback for invalid commands
   - AI help for failed commands
   - safe fix / rerun flow

3. **Agent Daemon**
   - Shell Agent
   - Terminal Agent
   - Planner / router
   - Memory Manager
   - Policy Engine
   - Tool Registry
   - Model Adapter
   - Audit Logger

4. **Local Data Layer**
   - settings store
   - permission store
   - memory store
   - action/event log
   - provider/API config

## Product Goals
### Goal 1: AI-native shell
The shell agent should help with:
- summarizing current work
- app and file navigation
- notifications and focus mode
- screen/context explanation with permission
- system troubleshooting
- cross-app orchestration

### Goal 2: AI-native terminal
Terminal behavior:
1. Parse user input.
2. Determine whether it is valid shell syntax/command.
3. If valid, execute normally.
4. If not valid, route to Terminal Agent.
5. If execution fails, capture stderr + exit code and ask Terminal Agent to explain and suggest a fix.
6. Let the user copy, insert, or rerun a suggested fix.

### Goal 3: Local-first orchestration
Keep the following local:
- permissions
- logs
- memory index
- settings
- provider/API settings
- audit trail
- policy rules

Use remote LLM APIs for reasoning unless later local-model support is added.

### Goal 4: Safety
AI must never silently perform dangerous actions.
Every action must be visible, logged, attributable, and approval-gated when risky.

## Setup Wizard Requirement (NEW)
During first-run OS/app setup, the user must be asked how they want to configure LLM access.

### Setup Wizard Screen: LLM Configuration
The setup flow must include a dedicated step called **AI Provider Setup**.

The user should be asked:
- Do you want to use **one LLM API configuration for both Shell Agent and Terminal Agent**?
- Or do you want to use **separate API configurations**, one for Shell Agent and one for Terminal Agent?

### Supported modes
#### Mode A: Shared provider/key
One provider + API key is used for both agents.

Fields:
- provider
- API key
- base URL (optional)
- model for shell agent
- model for terminal agent

Notes:
- provider/key can be shared while models may still differ.
- Example: same OpenAI-compatible API, but different models for shell vs terminal.

#### Mode B: Separate providers/keys
Separate configuration for each agent.

Fields for Shell Agent:
- provider
- API key
- base URL (optional)
- model

Fields for Terminal Agent:
- provider
- API key
- base URL (optional)
- model

### Provider support
Design the configuration system so it can support:
- OpenAI-compatible APIs
- Anthropic-like providers via adapter
- local OpenAI-compatible gateways
- future custom providers

Store provider config in a generic adapter schema.

### Setup UX requirements
- Offer a simple toggle:
  - `Use one API for all AI features`
  - `Use separate APIs for Shell and Terminal`
- Default to shared mode for simplicity.
- Show an “Advanced” section for base URL and custom headers in future-compatible schema.
- Validate credentials before finishing setup when possible.
- Provide a “Skip for now” option, but AI features remain disabled until configured.

### Validation behavior
When the user enters provider settings:
- run a lightweight validation call if supported
- verify API key format where possible
- verify endpoint reachability if base URL is custom
- verify model name if provider supports model listing

If validation fails:
- show clear error
- do not discard entered values unless user chooses to clear them
- allow saving as unverified if the user explicitly chooses to continue

### Secure storage requirements
API keys must:
- never be stored in plaintext config files
- be stored in Linux Secret Service / libsecret or equivalent secure credential storage
- be referenced by secret ID in app settings
- be editable later in Settings > AI Providers

### Runtime routing behavior
At runtime:
- Shell Agent uses Shell provider config
- Terminal Agent uses Terminal provider config
- In shared mode, both resolve to the same stored provider profile
- If one agent is configured and the other is not, only the configured agent should be enabled
- If provider validation later fails at runtime, show a non-blocking warning and let the user fix it in settings

### Settings requirements
The app must include **Settings > AI Providers** where the user can:
- switch between shared and separate mode
- update provider names
- update models
- replace API keys
- test connection
- disable one or both agents
- inspect last validation result

### Data model requirement for provider config
Suggested structure:

```json
{
  "mode": "shared",
  "shared_profile_id": "profile_default",
  "shell_profile_id": "profile_default",
  "terminal_profile_id": "profile_default"
}
```

Provider profile example:

```json
{
  "id": "profile_default",
  "provider": "openai_compatible",
  "base_url": "https://api.example.com/v1",
  "model": "gpt-5.1",
  "secret_ref": "secret://aegis/profile_default/api_key",
  "validated_at": "2026-03-22T12:00:00Z",
  "last_validation_status": "ok"
}
```

If separate mode is used, shell and terminal can reference different profile IDs.

## Shell Agent Design
### Context levels
#### Level 0: Metadata only
- app names
- window titles
- focus state
- workspace state

#### Level 1: Structured visible content
- selected text
- clipboard (permissioned)
- notifications
- accessibility tree where available
- filenames and file selection

#### Level 2: Pixel context
- screenshots
- OCR/screen summarization

Default to the lowest level needed. Escalate with permission.

### Shell agent tools
- active window inspector
- open windows inspector
- app launcher
- workspace manager
- notification manager
- screenshot tool
- clipboard tool
- file browser tool
- settings search tool
- process inspector

## Terminal Agent Design
### Input classification
The classifier should identify:
- valid shell command
- incomplete shell command
- invalid shell command
- natural-language request
- mixed command + question
- dangerous command

### Execution rules
- valid command -> execute
- incomplete command -> prompt user / shell continuation behavior
- invalid or natural-language input -> AI answer mode
- dangerous command -> require warning/approval according to policy

### Failure repair flow
On non-zero exit:
- capture command
- capture stdout/stderr
- capture exit code
- capture cwd
- capture shell type
- optionally include a small recent history window
- ask Terminal Agent to explain failure and suggest safe next steps

### Repair response shape
```json
{
  "summary": "The command failed because 'pus' is not a git subcommand.",
  "cause": "Likely typo: 'pus' instead of 'push'.",
  "suggested_command": "git push origin main",
  "risk": "low",
  "auto_rerun_allowed": false
}
```

## Safety Model
### Permission categories
- screen metadata access
- screenshot access
- clipboard access
- selected text access
- file access
- terminal execution
- app launch
- settings modification
- network calls
- privileged operations

### Always require approval for
- file deletion
- package install/remove
- system configuration changes
- privileged commands
- sending messages or submissions
- destructive shell commands
- bulk file operations

### Audit log
Every AI-initiated or AI-suggested action must record:
- timestamp
- user request
- agent used
- tools used
- action proposed
- action executed
- approval status
- result
- rollback hint if available

## Memory System
Memory types:
- user preferences
- shell/terminal preferences
- command habits
- project context
- troubleshooting history
- approved automation patterns

Memory rules:
- user can inspect/edit/delete memories
- each memory has source and timestamp
- stale memories can expire

Example:
```json
{
  "id": "mem_001",
  "type": "preference",
  "content": "User prefers zsh and concise terminal explanations.",
  "source": "explicit_user_statement",
  "created_at": "2026-03-22T10:00:00Z",
  "confidence": 1.0,
  "editable": true,
  "ttl_days": 365
}
```

## Recommended Architecture
### High-level
```text
[Shell UI] ----\
                >---- [Agent Daemon] ---- [Local DB / Memory / Logs]
[Terminal UI] -/
                    |-- Shell Agent
                    |-- Terminal Agent
                    |-- Planner
                    |-- Policy Engine
                    |-- Tool Registry
                    |-- Model Adapter
                    |-- Audit Logger
                    |-- PTY Service
```

### Process split
1. **Shell UI**
2. **Terminal UI**
3. **Agent Daemon**
4. **Minimal privileged helper** (optional, tightly scoped)

## Preferred Tech Stack
### Recommended
- UI: Tauri + React + TypeScript
- Daemon: Rust
- Terminal backend: Rust PTY integration
- DB: SQLite
- IPC: Unix domain sockets or DBus
- Secrets: libsecret / Secret Service
- Packaging: Flatpak

### Prototype-friendly alternative
- UI: Tauri/Electron + React
- Daemon: Python
- DB: SQLite

## Repo Structure
```text
aegis-os/
  apps/
    shell-ui/
    terminal-ui/
    settings-ui/
  services/
    agent-daemon/
    pty-service/
    policy-service/
    memory-service/
  packages/
    ipc-contracts/
    tool-registry/
    model-adapter/
    audit-log/
    linux-integration/
    terminal-core/
    shell-core/
  docs/
    architecture.md
    ipc.md
    permissions.md
    memory.md
    providers.md
    terminal-agent.md
    shell-agent.md
  tests/
```

## Mandatory Screens
- desktop shell
- assistant side panel
- terminal window
- approvals center
- memory manager
- action timeline
- settings
- AI providers settings

## Acceptance Criteria
### Terminal
- valid commands run normally
- natural-language input is answered by AI
- failed commands trigger AI explanation
- suggested fixes can be inserted or rerun
- dangerous commands are flagged

### Shell
- user can invoke AI globally
- shell agent can summarize current desktop state
- shell agent can help navigate and launch apps
- shell agent can explain visible context with permission
- user can review logs, approvals, and memory

### Setup / Provider config
- first-run setup asks shared vs separate provider mode
- provider config can be saved securely
- credentials can be validated
- settings allow editing later
- shell and terminal can use different providers/models

## First Deliverables for Codex
1. architecture doc
2. repo skeleton
3. IPC schema
4. provider config schema and setup wizard
5. terminal classification/execution pipeline
6. shell agent context pipeline
7. policy engine spec
8. memory schema
9. MVP task breakdown
10. bootstrap implementation of:
   - shell UI
   - terminal UI
   - daemon
   - provider setup screen
   - one demo shell action
   - one demo terminal AI fallback
   - one demo failed-command repair flow
