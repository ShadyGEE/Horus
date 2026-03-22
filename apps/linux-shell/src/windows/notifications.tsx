export default function NotificationsWindow() {
  return (
    <window
      name="horus-notifications"
      namespace="horus"
      visible={false}
      default-width={420}
      default-height={520}>
      <box vertical class="horus-panel" spacing={12}>
        <label class="horus-title" xalign={0} label="Notifications Center" />
        <box vertical class="horus-section" spacing={8}>
          <label xalign={0} label="- Build status changed: daemon scaffold ready." />
          <label xalign={0} label="- Terminal repair suggestion available." />
          <label xalign={0} label="- Provider validation completed successfully." />
        </box>
      </box>
    </window>
  )
}
