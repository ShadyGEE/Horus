# Terminal Agent

## Classification buckets

- valid shell command
- incomplete shell command
- invalid shell command
- natural-language request
- mixed command + question
- dangerous command

## Execution flow

1. classify input
2. execute valid safe commands
3. route invalid/natural language to AI mode
4. evaluate dangerous commands through policy
5. on failure, create repair request with stderr, exit code, shell, cwd, and recent history

The prototype classifier lives in `packages/terminal-core/classifier.js`.
