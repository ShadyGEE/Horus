import net from "node:net"

const isWindows = process.platform === "win32"
const socketPath = process.env.HORUS_SOCKET_PATH || (isWindows
  ? "\\\\.\\pipe\\horus-agent-daemon"
  : `/run/user/${process.getuid?.() ?? "1000"}/horus/daemon.sock`)

const messageType = process.argv[2] || "health.ping"
const rawPayload = process.argv[3]

let payload = {}
if (rawPayload) {
  try {
    payload = JSON.parse(rawPayload)
  } catch {
    console.error("Payload must be valid JSON.")
    process.exit(1)
  }
}

const message = {
  id: `cli_${Date.now()}`,
  type: messageType,
  source: "shell",
  target: "agent-daemon",
  timestamp: new Date().toISOString(),
  payload,
}

const socket = net.createConnection(socketPath, () => {
  socket.write(`${JSON.stringify(message)}\n`)
})

socket.on("data", (chunk) => {
  process.stdout.write(chunk.toString("utf8"))
  socket.end()
})

socket.on("error", (error) => {
  console.error(`Failed to connect to Horus daemon at ${socketPath}`)
  console.error(error.message)
  process.exit(1)
})
