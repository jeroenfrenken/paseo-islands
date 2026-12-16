<img src="assets/icon.png" width="96" alt="">

# Paseo Floating Islands

A plugin for [Paseo](https://paseo.sh) that turns the window into calm, floating islands. The sidebar, every pane of a split and the files panel each float as their own rounded panel. On top, the workspace title, quick switch buttons for your last workspaces and the header buttons sit as small islands. Cmd+N opens New workspace as a floating dialog.

![Split screen, Night](screenshots/night-split.png)

## Features

- **Floating islands layout**: the sidebar, the workspace and the files panel are rounded panels on a deeper background. Each pane of a split is its own island.
- **Floating top row**: the open workspace's title with its project icon, buttons for the three workspaces you used last, and Paseo's header buttons. Each switch button shows Paseo's status mark: ready ones (green dot) first, then the ones still working, then the finished ones you already saw.
- **Cmd+N New workspace dialog**: a compact composer floats over the screen you are on, with project, branch, host, model, thinking level, mode, Worktree or Local, and attachments. Cmd+P opens the project list.
- **Two themes**: Floating Islands · Night and Floating Islands · Day.
- Works with the macOS desktop app (window buttons sit inside the sidebar island) and in the browser.

## Screenshots

### Split screen

| Night | Day |
| --- | --- |
| ![Split screen, Night](screenshots/night-split.png) | ![Split screen, Day](screenshots/day-split.png) |

### Cmd+N New workspace

| Night | Day |
| --- | --- |
| ![New workspace dialog, Night](screenshots/night-new-workspace.png) | ![New workspace dialog, Day](screenshots/day-new-workspace.png) |

### Panels open

Sidebar and files panel open.

| Night | Day |
| --- | --- |
| ![Panels open, Night](screenshots/night-panels-open.png) | ![Panels open, Day](screenshots/day-panels-open.png) |

### Panels collapsed

Sidebar closed: the title island starts right after the window buttons.

| Night | Day |
| --- | --- |
| ![Panels collapsed, Night](screenshots/night-collapsed.png) | ![Panels collapsed, Day](screenshots/day-collapsed.png) |

## Install

Requires Paseo 0.21.4 or later, with plugins enabled.

```sh
paseo plugin install https://github.com/jeroenfrenken/paseo-islands
```

Then allow the plugin when Paseo asks, and pick **Floating Islands · Night** or **Floating Islands · Day** under Settings > Appearance.

## Settings

Under Settings > Plugins > Paseo Floating Islands:

- **Island layout**: on or off, with snug, comfortable or airy spacing.
- **Floating header and panes**: the floating top row and one island per pane.
- **Replace Paseo's New workspace**: let Cmd+N, the sidebar + and the project rows open the floating dialog.

These are stored per device. Phone layouts are not changed.

See [OVERVIEW.md](OVERVIEW.md) for the full description.

## Development

```sh
npm install
npm run typecheck
paseo plugin install ./        # from a local checkout
paseo plugin reload floating-islands
```

The layout is a stylesheet keyed to Paseo's window structure. A Paseo release that changes that structure can stop parts of it from applying; the rest of the app keeps working.

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for what changed in each version.

## License

MIT, see [LICENSE](LICENSE).
