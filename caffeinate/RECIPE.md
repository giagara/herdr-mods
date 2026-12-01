# Caffeinate

A small coffee-cup button for the Herdr app's status bar that keeps the Mac
awake. Click it and the cup lights up with the word "awake": macOS won't sleep,
dim the display or idle the disk while long agent runs finish. Click again and
the Mac goes back to its normal sleep settings. macOS only.

![Caffeinate](preview.png)

## What you see

- One block, 80 px wide and as tall as its row (28 px in the status bar it was
  built for), placed at the right end of the bottom status row, after
  `workspace-status`.
- Background `theme().chrome`, with a 1 px top border in `theme().border` so it
  lines up with the status bar beside it.
- Centered inside it, a pill (padding 6 px × 2 px, radius 5 px, text 11.8 px)
  holding a 14 px lucide-style coffee cup (`coffee.svg`, `stroke="currentColor"`,
  stroke width 1.5).
- **Off:** only the cup, in `theme().dim`, no pill background.
- **On:** the cup and the word `awake`, 5 px apart, in `theme().accent`, on a
  `theme().selected` pill.
- Hover over the pill: `theme().hover` background.

## How it behaves

- Click when off: starts `caffeinate -dims` in the background (`-d` display,
  `-i` idle, `-m` disk, `-s` system sleep on AC power) and the button turns on
  once the script confirms it.
- Click when on: kills that `caffeinate` process and the button turns off.
- While a click is being handled, further clicks are ignored.
- The state lives in a pidfile, not in the mod, so it survives mod reloads,
  layout switches and app restarts: reopening Herdr shows "awake" if the
  `caffeinate` it started is still running.
- Every 10 seconds it re-reads the state, so a `caffeinate` killed outside
  Herdr (Activity Monitor, `kill`, a reboot) shows as off within 10 s.
- Agent statuses don't affect it: it is a manual switch.

## Built from

- `mods/caffeinate/mod.json`: `{ "place": "none" }`. It is placed by a layout
  block, not opened on its own.
- `mods/caffeinate/main.js`: a gpui-kit `View`. `init` calls the script with
  `status` and sets `cx.timer.every(10000, …)` to call it again. It skips both
  when `checking()` is true so `herdr-app check` runs nothing. `call(action)`
  runs `exec("/bin/sh", [<appHome>/mods/caffeinate/caffeinate.sh, action], { timeout: 5000 })`
  in `cx.spawn`. The button is on exactly when stdout trimmed is `on`. Imports
  `View, div, svg` from `gpui-kit`, `h_flex` from `gpui-base`, and
  `theme, exec, appHome, checking` from `herdr`.
- `mods/caffeinate/caffeinate.sh`: POSIX `sh`, `caffeinate.sh status|on|off`.
  Prints the resulting state, `on` or `off`. Pidfile:
  `${XDG_STATE_HOME:-$HOME/.local/state}/herdr-caffeinate.pid`. "Running" means
  the pidfile's pid exists *and* its command name is `caffeinate`, so a reused
  pid is never mistaken for it. `on` starts `nohup caffeinate -dims &` and
  writes `$!`. `off` kills that pid and removes the pidfile.
- Programs it runs: `/bin/sh`, `caffeinate`, `ps`, `sed`, `kill`. No network.
  It writes nothing outside the pidfile.
- Layout: a block in the status row, for example:

  ```json
  { "id": "caffeinate", "type": "block", "size": { "px": 80 }, "content": { "mod": "caffeinate" } }
  ```

  Shipped layouts can't be edited, so clone one first
  (`herdr-app do layout.clone '{"name":"main","as":"my-layout"}'`) and add the
  block to the clone's status row.

## Watch out

- The script path and icon path are hardcoded as `mods/caffeinate/…`. If the
  mod is installed under another folder name, rewrite both paths in `main.js`.
- `caffeinate` is started with `nohup` and outlives Herdr on purpose. Quitting
  the app does not let the Mac sleep again; click the cup off first (or
  `kill` the pid in the pidfile).
- `-s` only prevents system sleep on AC power; on battery, macOS can still
  sleep the system. The display and idle assertions still apply.
- Without the `checking()` guard, `herdr-app check` would run the script for
  real.
- Not for Linux or Windows: there is no `caffeinate` there.

## Done when

- `herdr-app check mods/caffeinate` passes.
- Clicking the cup shows "awake" and `pmset -g assertions` lists a
  `caffeinate` process holding `PreventUserIdleDisplaySleep`.
- Clicking again removes the label and the assertion, and the pidfile is gone.
- With it on, `herdr-app` restarted: the button still shows "awake".
- With it on, `kill $(cat ~/.local/state/herdr-caffeinate.pid)`: within 10 s
  the button turns off.
