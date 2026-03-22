import { Gtk } from "ags/gtk4"

type BarProps = {
  anchor: number
}

export default function Bar({ anchor }: BarProps) {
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
          <label class="horus-chip" label="Workspace 2" />
          <label class="horus-chip" label="3 approvals pending" />
          <label class="horus-chip" label="Provider OK" />
        </box>

        <box $type="end" spacing={10}>
          <button class="horus-button" label="Launcher" />
          <button class="horus-button" label="Assistant" />
        </box>
      </centerbox>
    </window>
  )
}
