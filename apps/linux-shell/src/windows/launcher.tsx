import { loadRuntimeSnapshot, providerStatusLabel } from "../state/runtime"

export default function Launcher() {
  const snapshot = loadRuntimeSnapshot("level0")

  return (
    <window
      name="horus-launcher"
      namespace="horus"
      visible={false}
      default-width={720}
      default-height={420}>
      <box vertical class="horus-panel" spacing={12}>
        <label class="horus-title" xalign={0} label="Launcher" />
        <entry placeholder-text="Search apps, files, actions, or memories..." />
        <box vertical class="horus-section" spacing={8}>
          <label xalign={0} label="Suggested actions" />
          <label xalign={0} label="- Open terminal" />
          <label xalign={0} label={`- Summarize ${snapshot.context.workspace}`} />
          <label xalign={0} label={`- Search provider settings (${providerStatusLabel(snapshot.providers)})`} />
          <label xalign={0} label={`- Inspect persistence (${snapshot.persistence.backend})`} />
        </box>
      </box>
    </window>
  )
}
