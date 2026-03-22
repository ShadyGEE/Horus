import { loadRuntimeSnapshot } from "../state/runtime"

export default function SidePanel() {
  const snapshot = loadRuntimeSnapshot("level0")

  return (
    <window
      name="horus-side-panel"
      namespace="horus"
      visible
      default-width={420}
      halign={1}
      valign={1}>
      <box vertical class="horus-panel" spacing={12}>
        <label class="horus-title" label="Assistant Side Panel" xalign={0} />
        <label
          class="horus-muted"
          wrap
          xalign={0}
          label={snapshot.context.summary}
        />

        <box vertical class="horus-section" spacing={8}>
          <label xalign={0} label="Approvals Inbox" />
          {snapshot.approvals.map((item) => (
            <label xalign={0} wrap label={`- ${item.title} (${item.status})`} />
          ))}
        </box>

        <box vertical class="horus-section" spacing={8}>
          <label xalign={0} label="Memory Center" />
          {snapshot.memories.map((item) => (
            <label xalign={0} wrap label={`- ${item.content}`} />
          ))}
        </box>

        <box vertical class="horus-section" spacing={8}>
          <label xalign={0} label="Activity Timeline" />
          {snapshot.audit.map((item) => (
            <label xalign={0} wrap label={`- ${item.action_proposed}: ${item.result}`} />
          ))}
        </box>
      </box>
    </window>
  )
}
