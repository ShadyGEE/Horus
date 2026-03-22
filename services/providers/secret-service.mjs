import { execFile } from "node:child_process"
import { promisify } from "node:util"

const execFileAsync = promisify(execFile)

export async function storeSecret(secretRef, value) {
  if (process.platform !== "linux") {
    return { ok: false, backend: "unavailable", message: "Secret Service requires Linux and secret-tool." }
  }

  const [service, account] = parseSecretRef(secretRef)
  await execFileAsync(
    "secret-tool",
    ["store", "--label=Horus Provider Secret", "service", service, "account", account],
    { input: value },
  )

  return { ok: true, backend: "libsecret" }
}

export async function lookupSecret(secretRef) {
  if (process.platform !== "linux") {
    return {
      ok: false,
      backend: "unavailable",
      message: "Secret lookup requires Linux and secret-tool.",
      value: null,
    }
  }

  const [service, account] = parseSecretRef(secretRef)
  const { stdout } = await execFileAsync("secret-tool", ["lookup", "service", service, "account", account])
  return { ok: true, backend: "libsecret", value: stdout.trim() }
}

function parseSecretRef(secretRef) {
  const cleaned = secretRef.replace(/^secret:\/\//, "")
  const segments = cleaned.split("/")
  const service = segments.slice(0, -1).join(".")
  const account = segments.at(-1) || "default"
  return [service, account]
}
