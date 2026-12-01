# herdr-mods

Mods for the [Herdr](https://herdr.dev) desktop app. Each folder is one mod,
laid out like `~/.config/herdr-app`, with a `RECIPE.md` that describes it and a
`preview.png`.

| Mod | What it does | Platform |
| --- | --- | --- |
| [caffeinate](caffeinate/) | A coffee-cup button in the status bar that keeps the Mac awake (`caffeinate -dims`). | macOS |

## Install

Ask your agent to add `https://github.com/giagara/herdr-mods/tree/main/<mod>`,
or copy `<mod>/mods/<mod>/` into `~/.config/herdr-app/mods/` yourself. Then run
`herdr-app check ~/.config/herdr-app/mods/<mod>` and add a block for it to a
layout (see the mod's `RECIPE.md`).

These mods run programs on your machine: read the recipe before you install one.
