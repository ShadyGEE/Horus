export default function Overlay() {
  return (
    <window
      name="horus-overlay"
      namespace="horus"
      visible={false}
      default-width={640}
      default-height={320}>
      <box vertical class="horus-panel" spacing={12}>
        <label class="horus-title" xalign={0} label="Command Palette / Overlay" />
        <label
          class="horus-muted"
          wrap
          xalign={0}
          label="This surface will host quick actions, approvals, and cross-app AI orchestration."
        />
      </box>
    </window>
  )
}
