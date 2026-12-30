# Changelog

All notable changes to Paseo Floating Islands. Versions follow [Semantic Versioning](https://semver.org).

## 0.1.5 (2026-12-30)

Requires Paseo 0.23.0 or later.

### Added

- Choose **No project** in the Cmd+N dialog to start a chat in its own folder on the host. The dialog hides branch and worktree controls and remembers the choice per host.
- The sidebar's **No project** button and Paseo's projectless New workspace links open the dialog with **No project** selected.

### Changed

- The docked sidebar in the main window and the Settings navigation are now transparent. They sit directly on the window background in Floating Islands · Night and Day instead of floating as separate panels; the workspace, files panel, split panes and Settings detail page remain islands.
- The sidebar's top scroll fade now fades from the window background instead of the old sidebar surface.

### Fixed

- Switching projects clears both branch fields.

## 0.1.4 (2026-12-28)

### Added

- Agent profiles in the Cmd+N dialog's model picker, as in Paseo's own. Picking one sets its provider, model, mode, thinking level, provider options and system prompt. Search covers profiles too, and the gear next to Profiles opens them in Paseo's settings.
- The picker follows the models picked under Settings > Providers and folds the others under "All models".
- Providers that are still starting or failed to start are listed with their status or error.

### Changed

- Tidier model picker: inset rows with rounded highlights, icons and labels lined up, settings at the right edge without repeating the name, and a check on the profile in use.
- Softer, consistent hover and pressed states throughout the dialog.
- Arrow keys in the picker work as in Paseo's: ← goes to the list of providers, → goes back to the models.

### Fixed

- A click elsewhere in the Cmd+N dialog now closes the open menu (project, branch, model, thinking level, mode). Clicking another control opens its menu right away.
- The Cmd+N dialog's model picker was empty and said "No providers are ready on this host", also when providers were ready. It now reads the compact provider list Paseo's app hands to plugins ([#1](https://github.com/jeroenfrenken/paseo-islands/issues/1)).
- Providers that are still starting when the dialog opens now show up once they are ready, and a failed request shows its error.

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
