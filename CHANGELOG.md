# Changelog

All notable changes to Paseo Floating Islands. Versions follow [Semantic Versioning](https://semver.org).

## 0.1.3 (2026-12-18)

### Changed

- The Cmd+N dialog opens the new workspace as soon as the app knows it (without a "Workspace unavailable" flash), like Paseo's own New workspace screen, instead of waiting until the worktree is set up, the agent runs and its first prompt has started.
- The dialog preselects the project you last created a workspace in, then the project on screen, then the most recent one. Opening it from a project (its New workspace row or the Command Center) still preselects that project.
- Turning off **Replace Paseo's New workspace** in the plugin settings now takes effect right away: Cmd+N, the sidebar + and the Command Center open Paseo's own full-screen New workspace page, without restarting Paseo.

### Fixed

- The files panel no longer shows a thin line along its edge: its 1px outline is gone, the soft shadow stays.
- No more line under the files panel's tabs (Files, Changes).
- A long model name pushed the Create button out of the dialog. The model name now truncates and the other controls keep their size.

## 0.1.2 (2026-12-16)

### Added

- Mode control in the Cmd+N New workspace dialog, next to the thinking level. Pick the provider's mode (for example Auto mode, Accept File Edits or Bypass) for the first agent.

### Fixed

- The Cmd+N dialog created agents in the provider's first mode, which for some providers asks before every tool. It now starts with the mode you last picked in the dialog for that provider (kept across restarts), else the mode Paseo's own New workspace screen last used, else the provider's default.
- The dialog also starts with the model and thinking level Paseo's own New workspace screen last used, when you have not picked one in the dialog yet.

## 0.1.1 (2026-12-16)

### Fixed

- Settings detail pages (for example Settings > Providers > a provider) lost the islands layout. Paseo keeps the previous settings screen mounted but hidden there; the plugin now uses the visible one.
- A thin vertical line showed at the top, just left of the files panel, when the panel was open on macOS. It was the empty island behind the header buttons; it is now hidden when there are no buttons.
- The project icon in the title island did not show when the sidebar was grouped by status or not grouped, or when the header left out the project name. The icon now comes from the selected workspace row, and is remembered per workspace for when the sidebar is closed.

## 0.1.0 (2026-12-16)

First release.

- Floating islands layout: sidebar, each pane of a split and the files panel as rounded panels.
- Floating top row with the workspace title, quick switch buttons with Paseo's status marks, and the header buttons.
- Cmd+N New workspace dialog with project, branch, host, model, thinking level, Worktree or Local, and attachments.
- Floating Islands · Night and Floating Islands · Day themes.
