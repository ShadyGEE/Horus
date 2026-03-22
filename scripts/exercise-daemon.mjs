import net from "node:net"

const isWindows = process.platform === "win32"
const socketPath = process.env.HORUS_SOCKET_PATH || (isWindows
  ? "\\\\.\\pipe\\horus-agent-daemon"
  : `/run/user/${process.getuid?.() ?? "1000"}/horus/daemon.sock`)

function send(type, payload = {}) {
  return new Promise((resolve, reject) => {
    const message = {
      id: `test_${Date.now()}_${Math.random().toString(16).slice(2)}`,
      type,
      source: "shell",
      target: "agent-daemon",
      timestamp: new Date().toISOString(),
      payload,
    }

    const socket = net.createConnection(socketPath, () => {
      socket.write(`${JSON.stringify(message)}\n`)
    })

    let buffer = ""

    socket.on("data", (chunk) => {
      buffer += chunk.toString("utf8")
      const line = buffer.trim()
      if (line) {
        try {
          const parsed = JSON.parse(line)
          socket.end()
          resolve(parsed)
        } catch {
          // wait for a full line
        }
      }
    })

    socket.on("error", reject)
  })
}

const responses = []
responses.push(await send("health.ping"))
responses.push(await send("shell.snapshot", { level: "level0" }))
responses.push(await send("settings.set", {
  key: "shell.preferences",
  value: { context_level: "level0", assistant_panel_open: true },
}))
responses.push(await send("shell.approvals.update", {
  id: "approval_focus_mode",
  status: "approved",
}))
responses.push(await send("persistence.status"))

console.log(JSON.stringify(responses, null, 2))
