#!/usr/bin/env -S ags run

import app from "ags/gtk4/app"
import { Astal } from "ags/gtk4"
import Bar from "./src/windows/bar"
import SidePanel from "./src/windows/side-panel"
import Launcher from "./src/windows/launcher"
import Overlay from "./src/windows/overlay"
import NotificationsWindow from "./src/windows/notifications"
import { loadTheme } from "./src/theme"

app.start({
  css: loadTheme(),
  main() {
    const { TOP, LEFT, RIGHT } = Astal.WindowAnchor

    return [
      Bar({
        anchor: TOP | LEFT | RIGHT,
      }),
      SidePanel(),
      Launcher(),
      Overlay(),
      NotificationsWindow(),
    ]
  },
})
