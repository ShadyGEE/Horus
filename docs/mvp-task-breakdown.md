# MVP Task Breakdown

1. Replace static shell prototype with React/Tauri shell app.
2. Replace static terminal prototype with PTY-backed terminal surface.
3. Replace static settings prototype with persisted provider configuration screens.
4. Implement daemon as a long-lived local service with IPC socket.
5. Back provider profiles with libsecret/Secret Service.
6. Add SQLite stores for settings, audit, and memory.
7. Wire shell tools for window metadata, launcher, notifications, and screenshots.
8. Wire terminal execution and stderr capture to PTY service.
9. Add real validation adapters for OpenAI-compatible and Anthropic-like providers.
10. Add automated tests for classifier, policy engine, provider routing, and approval gating.
