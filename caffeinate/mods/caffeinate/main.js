// Caffeinate toggle for the status bar: a coffee cup that keeps the Mac awake.
// Click: starts `caffeinate -dims` in the background (cup lights up); click
// again: stops it. State is a pidfile (caffeinate.sh), so it survives reloads
// and app restarts, and a caffeinate killed elsewhere shows as off.
import { View, div, svg } from "gpui-kit";
import { h_flex } from "gpui-base";
import { theme, exec, appHome, checking } from "herdr";

const SCRIPT = () => `${appHome()}/mods/caffeinate/caffeinate.sh`;

export default class Caffeinate extends View {
  init(_props, cx) {
    this.on = false;
    this.busy = false;
    if (checking()) return;
    this.call("status", cx);
    // Only to notice a caffeinate stopped outside Herdr; cheap and rare.
    cx.timer.every(10000, (cx) => this.call("status", cx));
  }

  call(action, cx) {
    cx.spawn(async (cx) => {
      try {
        const r = await exec("/bin/sh", [SCRIPT(), action], { timeout: 5000 });
        const on = r.stdout.trim() === "on";
        if (on !== this.on || this.busy) { this.on = on; this.busy = false; cx.notify(); }
      } catch (e) {
        console.log("caffeinate:", e);
        this.busy = false;
        cx.notify();
      }
    });
  }

  render() {
    const t = theme();
    const on = this.on;
    return h_flex().id("caffeinate-root").size_full().items_center().justify_center()
      .bg(t.chrome).border_t(1).border_color(t.border)
      .child(
        h_flex().id("caffeinate").gap(5).items_center().px(6).py(2).rounded(5)
          .text_size(11.8)
          .text_color(on ? t.accent : t.dim)
          .when(on, (el) => el.bg(t.selected))
          .hover((s) => s.bg(t.hover))
          .on_click((_e, cx) => {
            if (this.busy) return;
            this.busy = true;
            this.call(on ? "off" : "on", cx);
          })
          .child(svg("mods/caffeinate/coffee.svg").size(14))
          .when(on, (el) => el.child("awake")));
  }
}
