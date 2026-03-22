import { Gtk } from "ags/gtk4"
import { loadRuntimeSnapshot, approvalsLabel, providerStatusLabel } from "../state/runtime"

type BarProps = {
  anchor: number
}

export default function Bar({ anchor }: BarProps) {
  const snapshot = loadRuntimeSnapshot("level0")

  return (
    <window
      name="horus-bar"
      namespace="horus"
      anchor={anchor}
      visible
      application={Gtk.Application.get_default()}>
      <centerbox class="horus-bar">
        <box $type="start" spacing={12}>
          <label class="horus-brand" label="HORUS" />
          <label class="horus-muted" label="AI-native shell layer" />
        </box>

        <box $type="center" spacing={10}>
          <label class="horus-chip" label={snapshot.context.workspace} />
          <label class="horus-chip" label={approvalsLabel(snapshot)} />
          <label class="horus-chip" label={providerStatusLabel(snapshot.providers)} />
        </box>

        <box $type="end" spacing={10}>
          <button class="horus-button" label="Launcher" />
          <button class="horus-button" label="Assistant" />
        </box>
      </centerbox>
    </window>
  )
}
