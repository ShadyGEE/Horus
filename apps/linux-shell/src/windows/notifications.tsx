import { loadRuntimeSnapshot } from "../state/runtime"

export default function NotificationsWindow() {
  const snapshot = loadRuntimeSnapshot("level0")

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
          {snapshot.notifications.map((item) => (
            <label xalign={0} wrap label={`- ${item.title}: ${item.body}`} />
          ))}
        </box>
      </box>
    </window>
  )
}
