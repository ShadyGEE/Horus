import { shellState, workspaceSummary } from "../state/shell-state"

export default function SidePanel() {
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
          label={workspaceSummary(shellState.contextLevel)}
        />

        <box vertical class="horus-section" spacing={8}>
          <label xalign={0} label="Approvals Inbox" />
          {shellState.approvals.map((item) => (
            <label xalign={0} wrap label={`- ${item}`} />
          ))}
        </box>

        <box vertical class="horus-section" spacing={8}>
          <label xalign={0} label="Memory Center" />
          {shellState.memories.map((item) => (
            <label xalign={0} wrap label={`- ${item}`} />
          ))}
        </box>

        <box vertical class="horus-section" spacing={8}>
          <label xalign={0} label="Activity Timeline" />
          {shellState.activity.map((item) => (
            <label xalign={0} wrap label={`- ${item}`} />
          ))}
        </box>
      </box>
    </window>
  )
}
