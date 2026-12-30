/**
 * A ghost sidebar sits directly on the window (the sea): no fill, outline or shadow of its own,
 * in both themes. Position, width and spacing stay exactly where they were; rows, badges and
 * controls keep their own backgrounds and states. Shared by the main sidebar and the Settings
 * navigation.
 */
function ghostSidebarCss(target: string, edge: number, gap: number, radius: number, sea: string): string {
  return `${target} {
  margin: ${edge}px 0 ${gap}px ${edge}px !important;
  border-radius: ${radius}px !important;
  overflow: hidden !important;
  border: 0 !important;
  background-color: transparent !important;
  box-shadow: none !important;
  box-sizing: border-box !important;
}
/* Paseo paints the sidebar surface on a full-size wrapper inside the slot; keep it see-through so
   the chrome, lists and footer sit on the window background without a stray panel. */
${target} [data-fi-edgeless] {
  background-color: transparent !important;
  border-color: transparent !important;
  box-shadow: none !important;
}
/* The top edge fade over the scroll list was tinted with the old sidebar surface; fade from the
   window background (the sea) instead so no strip shows above the list. */
${target} [data-testid="sidebar-top-scrim"] stop {
  stop-color: ${sea} !important;
}`;
}

/** The docked main sidebar has no island of its own; its slot is transparent. */
export function sidebarCss(row: string, edge: number, gap: number, radius: number, sea: string): string {
  const target = `${row} > [data-fi-sidebar]`;
  return `
/* The slot is transparent while docked beside the workspace (see computeTags). */
${ghostSidebarCss(target, edge, gap, radius, sea)}
/* The right dock divider would otherwise draw the island edge as a 1px line. */
${target} [data-testid="dock-divider-right"] {
  background-color: transparent !important;
}
`;
}

/** The Settings navigation is a ghost sidebar too; the detail pane stays an island. */
export function settingsSidebarCss(edge: number, gap: number, radius: number, sea: string): string {
  return ghostSidebarCss("[data-fi-settings-side]", edge, gap, radius, sea);
}
