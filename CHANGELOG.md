# Changelog

All notable changes to Paseo Floating Islands. Versions follow [Semantic Versioning](https://semver.org).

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
