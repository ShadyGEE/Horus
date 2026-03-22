import net from "node:net"
import fs from "node:fs"
import path from "node:path"
import { handleMessage } from "./router.mjs"

const isWindows = process.platform === "win32"
const runtimeDir = process.env.HORUS_RUNTIME_DIR || (isWindows
  ? "\\\\.\\pipe"
  : `/run/user/${process.getuid?.() ?? "1000"}/horus`)

const socketPath = process.env.HORUS_SOCKET_PATH || (isWindows
  ? "\\\\.\\pipe\\horus-agent-daemon"
  : path.join(runtimeDir, "daemon.sock"))

function ensureRuntimeDir() {
  if (isWindows) {
    return
  }

  fs.mkdirSync(runtimeDir, { recursive: true })
  if (fs.existsSync(socketPath)) {
    fs.rmSync(socketPath, { force: true })
  }
}

function parseJsonLine(line) {
  try {
    return JSON.parse(line)
  } catch {
    return null
  }
}

const server = net.createServer((socket) => {
  let buffer = ""

  socket.on("data", (chunk) => {
    buffer += chunk.toString("utf8")

    let boundary = buffer.indexOf("\n")
    while (boundary >= 0) {
      const line = buffer.slice(0, boundary).trim()
      buffer = buffer.slice(boundary + 1)

      if (line.length > 0) {
        const message = parseJsonLine(line)
        const response = message
          ? handleMessage(message)
          : {
              id: `resp_${Date.now()}`,
              type: "invalid.error",
              ok: false,
              timestamp: new Date().toISOString(),
              error: "Invalid JSON payload",
            }

        socket.write(`${JSON.stringify(response)}\n`)
      }

      boundary = buffer.indexOf("\n")
    }
  })
})

server.on("error", (error) => {
  console.error("Horus daemon server error:", error)
  process.exitCode = 1
})

ensureRuntimeDir()

server.listen(socketPath, () => {
  console.log(`Horus daemon listening on ${socketPath}`)
})

function cleanup() {
  server.close(() => {
    if (!isWindows && fs.existsSync(socketPath)) {
      fs.rmSync(socketPath, { force: true })
    }
    process.exit(0)
  })
}

process.on("SIGINT", cleanup)
process.on("SIGTERM", cleanup)
