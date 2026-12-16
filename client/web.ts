import { Platform } from "react-native";
import type { Spacing } from "../shared/settings";

// This plugin typechecks without the DOM library. Declare only what this module uses.
interface StyleElement {
  id: string;
  textContent: string | null;
  remove(): void;
}
interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}
interface DomElement {
  parentElement: DomElement | null;
  children: ArrayLike<DomElement>;
  contains(other: DomElement): boolean;
  getBoundingClientRect(): Rect;
  getAttribute(name: string): string | null;
  setAttribute(name: string, value: string): void;
  removeAttribute(name: string): void;
  querySelectorAll(selector: string): ArrayLike<DomElement>;
}
declare const location: { pathname: string; hash: string } | undefined;
declare const navigator: { userAgent: string } | undefined;
declare const window:
  | {
      setTimeout(fn: () => void, ms: number): number;
      paseoDesktop?: {
        window?: {
          getCurrentWindow?: () => { updateChrome?: (update: { trafficLightOffsetY?: number }) => Promise<unknown> };
        };
      };
    }
  | undefined;
declare function atob(data: string): string;
declare function getComputedStyle(el: DomElement): { display: string; flexDirection: string; position: string; borderBottomWidth: string };
declare function requestAnimationFrame(fn: () => void): number;
declare class MutationObserver {
  constructor(fn: () => void);
  observe(target: unknown, options: { childList?: boolean; subtree?: boolean; attributes?: boolean; attributeFilter?: string[] }): void;
  disconnect(): void;
}
declare const document:
  | {
      getElementById(id: string): StyleElement | null;
      createElement(tag: "style"): StyleElement;
      head: { appendChild(node: StyleElement): unknown };
      body: DomElement;
      querySelector(selector: string): DomElement | null;
      querySelectorAll(selector: string): ArrayLike<DomElement>;
    }
  | undefined;

const STYLE_ID = "paseo-floating-islands";
const GAPS: Record<Spacing, number> = { snug: 6, comfortable: 10, airy: 16 };

export interface IslandPalette {
  /** The "sea" behind the islands. */
  sea: string;
  surface: string;
  border: string;
}

/**
 * Selectors use the wide desktop shell's stable test ids only:
 *   [wide-shell] > … > surface(row) > [leading-region-slot] (sidebar) · division gap · content
 * The content wrapper is `display: contents` (verified on 0.21.4), so the panel is its first child.
 * Nothing matches on phones or unknown structures, so those keep Paseo's own layout.
 */
/* ---------------- macOS desktop title bar ---------------- */

/**
 * Paseo's desktop app on macOS draws the traffic lights at x 16, y 14 + offset, with offset -4.
 * A full island gap would put them on the sidebar island's top edge. On that window the sidebar
 * island keeps a 6px margin at the top and left, and the lights move down so they sit 10px inside it,
 * level with the sidebar's own header icons, which the island margin pushes down too.
 */
const MAC_EDGE = 6;
const PASEO_TRAFFIC_LIGHT_OFFSET = -4;
// One more point down, and the window-level sidebar toggle half a point up, puts the lights, that
// toggle and the title island on one line (measured on a Retina Mac).
const ISLAND_TRAFFIC_LIGHT_OFFSET = PASEO_TRAFFIC_LIGHT_OFFSET + MAC_EDGE + 1;
const MENU_BUTTON_SHIFT = MAC_EDGE - 0.5;

function desktopWindow() {
  if (typeof window === "undefined") return null;
  return window.paseoDesktop?.window?.getCurrentWindow?.() ?? null;
}

const isMacDesktop = () =>
  desktopWindow() !== null && typeof navigator !== "undefined" && /Macintosh|Mac OS X/.test(navigator.userAgent);

function setTrafficLightOffset(offset: number) {
  const win = desktopWindow();
  if (!win?.updateChrome || !isMacDesktop()) return;
  const apply = () => void win.updateChrome?.({ trafficLightOffsetY: offset }).catch(() => {});
  apply();
  // Paseo re-sends its own offset when the theme or appearance changes; land after it.
  window?.setTimeout(apply, 400);
}

function css(spacing: Spacing, palette: IslandPalette, panes: boolean): string {
  const gap = GAPS[spacing];
  const edge = isMacDesktop() ? Math.min(MAC_EDGE, gap) : gap;
  const radius = gap + 6;
  const row = '[data-testid="wide-shell"] div:has(> [data-testid="leading-region-slot"])';
  const island = `
    border-radius: ${radius}px !important;
    overflow: hidden !important;
    /* One soft outline, drawn by the shadow, and a diffuse lift; no border on top of it. */
    border: 0 !important;
    box-shadow: 0 0 0 1px rgba(0,0,0,.06), 0 6px 20px rgba(0,0,0,.07) !important;
    box-sizing: border-box !important;`;
  return `
${row} { background-color: ${palette.sea} !important; }
/* The slot is an island only while docked beside the workspace (see computeTags). */
${row} > [data-fi-sidebar] {
  margin: ${edge}px 0 ${gap}px ${edge}px !important;
  ${island}
}
${row} > [data-testid="leading-region-slot"] + div:not(:last-child) {
  background-color: transparent !important;
  border-right-color: transparent !important;
}
${row} > :last-child:not([data-testid="leading-region-slot"]) > :first-child {
  /* Same top edge as the sidebar, so every island is equally tall. */
  margin: ${edge}px ${gap}px ${gap}px !important;
  background-color: ${palette.surface} !important;
  ${island}
}
/* Sidebar closed: the workspace takes the window corner, with the same edge as the sidebar had. */
${row}:not(:has(> [data-fi-sidebar])) > :last-child:not([data-testid="leading-region-slot"]) > :first-child {
  margin-left: ${edge}px !important;
}
/* With the files panel open, the workspace and the panel become two islands (see tagSplits). */
${row} [data-fi-clear][data-fi-clear][data-fi-clear][data-fi-clear] {
  background-color: transparent !important;
  border-color: transparent !important;
  border-width: 0 !important;
  box-shadow: none !important;
  overflow: visible !important;
}
${row} [data-fi-divider] { opacity: 0 !important; }
[data-fi-edgeless][data-fi-edgeless] { border-color: transparent !important; }
${row} [data-fi-main] {
  background-color: ${palette.surface} !important;
  ${island}
}
${row} [data-fi-explorer] {
  margin-left: ${gap}px !important;
  ${island}
}
/* The files panel is nearly the sea's tone, so the 1px outline read as a stray line along it;
   the soft lift alone sets it apart. */
${row} [data-fi-explorer][data-fi-explorer] { box-shadow: 0 6px 20px rgba(0,0,0,.07) !important; }
/* No rule under the files panel's tabs: the tab row's own border and the 1px divider Paseo draws
   as the last child of the rail around it. */
${row} [data-fi-explorer] [data-testid="workspace-tabs-row"][data-testid="workspace-tabs-row"] { border-bottom-color: transparent !important; }
${row} [data-fi-explorer] :has(> * > [data-testid="workspace-tabs-row"]) > :last-child:not(:has([data-testid="workspace-tabs-row"])):empty { background-color: transparent !important; }
/* Settings renders in the shell's content area: drop that island, its own panes become islands. */
${row} > :last-child:not([data-testid="leading-region-slot"]) > :first-child:has([data-testid="settings-sidebar"]),
${row}:not(:has(> [data-fi-sidebar])) > :last-child:not([data-testid="leading-region-slot"]) > :first-child:has([data-testid="settings-sidebar"]) {
  margin: 0 !important;
  border-width: 0 !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  background-color: ${palette.sea} !important;
}
/* Settings: sidebar and detail pane as islands on the sea. */
[data-fi-sea] { background-color: ${palette.sea} !important; }
[data-fi-settings-side] {
  margin: ${edge}px 0 ${gap}px ${edge}px !important;
  ${island}
}
[data-fi-settings-detail] {
  margin: ${edge}px ${gap}px ${gap}px ${gap}px !important;
  background-color: ${palette.surface} !important;
  ${island}
}
${row} [data-testid="workspace-explorer-sidebar-resize-handle"] { background-color: transparent !important; }
/* Terminals run edge to edge in Paseo; inside a rounded island the first column and the corners
   got clipped. Room on every side, in the terminal's own background. */
${row} [data-terminal-scrollbar-root][data-terminal-scrollbar-root] {
  box-sizing: border-box !important;
  padding: 10px 8px 6px 14px !important;
}${panes ? headerCss(row, gap, radius, island, palette) : ""}
${row} [data-fi-titlebar] { right: ${Math.round(radius / 2) + 4}px !important; }
${row} [data-fi-titlebar-docked][data-fi-titlebar-docked] {
  top: var(--fi-tb-top) !important;
  right: var(--fi-tb-right) !important;
  height: var(--fi-tb-height) !important;
  border-bottom-width: 0 !important;
}${
    // macOS desktop: the window-level sidebar toggle next to the traffic lights moves down with them.
    isMacDesktop() ? `\n[data-testid="menu-button"] { transform: translateY(${MENU_BUTTON_SHIFT}px) !important; }` : ""
  }`;
}

/**
 * Floating header and panes. The workspace island dissolves into the sea. On top, the title (with
 * its ⋯ menu), the workspace switcher buttons (see switcher.tsx) and Paseo's header buttons each
 * float as their own islands; below, every pane of the split is its own island. A pane island is
 * drawn by a ::before layer, so the desktop app's header, which sits inside the first pane, stays
 * out of it. Tags: tagHeader and tagPanes; the measured offsets come in as CSS variables.
 */
const HEADER_HEIGHT = 36;
/** Paseo's tab row is 36px with its tabs 4px from the top and 6px from the side. */
const TAB_INSET = 8;
const TAB_ROW_HEIGHT = 36 + TAB_INSET - 4;
function headerCss(row: string, gap: number, radius: number, island: string, palette: IslandPalette): string {
  // The space between the title row and the panes, and between the panes of a split: tighter
  // than the gap around the sidebar and files panel.
  const inner = Math.max(4, Math.round(gap / 2));
  const half = inner / 2;
  const chipRadius = Math.min(radius, 12);
  const chip = `
  background-color: ${palette.surface} !important;
  border: 0 !important;
  border-radius: ${chipRadius}px !important;
  box-shadow: 0 0 0 1px rgba(0,0,0,.06), 0 4px 14px rgba(0,0,0,.06) !important;`;
  return `
${row} [data-fi-float][data-fi-float][data-fi-float][data-fi-float] {
  background-color: transparent !important;
  border-width: 0 !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  overflow: visible !important;
}
${row} [data-fi-header][data-fi-header] {
  height: ${HEADER_HEIGHT}px !important;
  min-height: ${HEADER_HEIGHT}px !important;
  margin-bottom: ${inner}px !important;
  background-color: transparent !important;
  border-width: 0 !important;
  overflow: visible !important;
}
${row} [data-fi-header-row][data-fi-header-row] {
  padding-right: 0 !important;
  border-bottom-width: 0 !important;
  height: ${HEADER_HEIGHT}px !important;
  gap: ${gap}px !important;
  overflow: visible !important;
}
/* Flush with the panels below; with Paseo's room for the macOS window buttons it stays put. */
${row} [data-fi-title-chip][data-fi-title-chip] { margin-left: var(--fi-chip-ml, 0px) !important; }
${row} [data-fi-title-chip] {
  flex: 0 0 auto !important;
  width: auto !important;
  min-width: 0 !important;
  max-width: 34% !important;
  height: ${HEADER_HEIGHT}px !important;
  padding: 0 8px 0 14px !important;
  ${chip}
}
${row} [data-fi-header] [data-testid="workspace-header-title"] { font-weight: 600 !important; }
/* Shrink-wrapped: Paseo lets the title group grow, which left empty room in the island. */
${row} [data-fi-title-chip] div { flex-grow: 0 !important; flex-basis: auto !important; }
${row} [data-fi-spacer] { display: none !important; }
${row} [data-fi-project-icon] {
  display: flex !important;
  flex: 0 0 auto !important;
  margin-right: 8px !important;
  align-self: center !important;
}
/* The project shows as its icon only, never by name. */
${row} [data-fi-title-chip] div:has(> [data-testid="workspace-header-subtitle"]) { display: none !important; }
${row} [data-fi-header-right-wrap] {
  flex: 1 1 0 !important;
  min-width: 0 !important;
  display: flex !important;
}
${row} [data-fi-header-right][data-fi-header-right] {
  flex: 1 1 0 !important;
  min-width: 0 !important;
  justify-content: flex-start !important;
  height: ${HEADER_HEIGHT}px !important;
  gap: ${gap}px !important;
  position: relative !important;
  isolation: isolate !important;
}
/* The switcher shrinks first; its chips keep room around them for their shadow. */
${row} [data-fi-header] [role="toolbar"] {
  gap: 2px !important;
  flex: 0 1 auto !important;
  min-width: 0 !important;
  overflow: hidden !important;
  padding: 6px !important;
  margin: -6px !important;
}
${row} [data-fi-header] [role="toolbar"] > * {
  flex-shrink: 1 !important;
  min-width: 48px !important;
  max-width: 200px !important;
  background-color: transparent !important;
  border: 0 !important;
  box-shadow: none !important;
}
/* The workspace buttons sit straight on the sea: no fill, no outline. Hovered, only a background
   fades in. */
${row} [data-fi-header] [role="toolbar"] button {
  height: ${HEADER_HEIGHT}px !important;
  width: 100% !important;
  max-width: 200px !important;
  padding: 0 10px 0 8px !important;
  gap: 8px !important;
  justify-content: flex-start !important;
  cursor: pointer !important;
  background-color: transparent !important;
  border: 0 !important;
  border-radius: ${chipRadius}px !important;
  box-shadow: none !important;
  transition: background-color .18s ease !important;
}
${row} [data-fi-header] [role="toolbar"] button:hover {
  background-color: ${palette.surface} !important;
}
/* Paseo's own buttons share one island, drawn behind them from the first to the last. */
${row} [data-fi-header-right]::before {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  left: var(--fi-actions-left, 100%);
  right: 0;
  z-index: -1;
  pointer-events: none;
  ${chip.replace(/ !important/g, "")}
}
/* No buttons (the files panel is open on macOS): no island, not even its 1px ring as a sliver. */
${row} [data-fi-header-right]:not(:has([data-fi-actions-start]))::before { display: none; }
${row} [data-fi-header-right] > * { margin-right: 0 !important; }
/* Room inside the buttons island on both ends, also when it holds a single button. */
${row} [data-fi-header-right]:has([data-fi-actions-start]) { padding-right: 6px !important; }
${row} [data-fi-actions-start] { margin-left: auto !important; }
${row} [data-fi-header-right] > :not([role="toolbar"]):not(:has([role="toolbar"])) { flex-shrink: 0 !important; }

${row} [data-fi-split-root][data-fi-split-root] {
  margin: -${half}px !important;
  background-color: transparent !important;
  overflow: visible !important;
}
${row} [data-fi-pane-slot][data-fi-pane-slot] { padding: ${half}px !important; }
${row} [data-fi-pane][data-fi-pane] {
  position: relative !important;
  isolation: isolate !important;
  background-color: transparent !important;
  overflow: visible !important;
}
${row} [data-fi-pane]::before {
  content: "";
  position: absolute;
  inset: var(--fi-pane-top, 0px) 0 0 0;
  z-index: -1;
  pointer-events: none;
  background-color: ${palette.surface};
  border-radius: ${radius}px;
  box-shadow: 0 0 0 1px rgba(0,0,0,.06), 0 6px 20px rgba(0,0,0,.07);
}
${row} [data-fi-body-top] {
  border-top-left-radius: ${radius}px !important;
  border-top-right-radius: ${radius}px !important;
  overflow: hidden !important;
}
${row} [data-fi-body] {
  border-radius: ${radius}px !important;
  overflow: hidden !important;
}
${row} [data-fi-body-bottom] {
  border-bottom-left-radius: ${radius}px !important;
  border-bottom-right-radius: ${radius}px !important;
  overflow: hidden !important;
}
${row} [data-fi-pane] [data-testid="workspace-tabs-row"] { border-bottom-color: transparent !important; }
/* Narrow panes get Paseo's compact header inside the pane: the same title and buttons islands. */
${row} [data-fi-compact-header][data-fi-compact-header] {
  margin-bottom: ${inner}px !important;
  background: transparent !important;
  border-width: 0 !important;
  overflow: visible !important;
}
${row} [data-fi-compact-header] > div { background: transparent !important; }
${row} [data-fi-compact-wrap][data-fi-compact-wrap] { padding: 0 !important; margin: 0 !important; overflow: visible !important; }
${row} [data-fi-compact-row][data-fi-compact-row] {
  padding: 0 !important;
  margin: 0 !important;
  height: ${HEADER_HEIGHT}px !important;
  gap: ${inner}px !important;
  border-width: 0 !important;
  overflow: visible !important;
}
${row} [data-fi-compact-title][data-fi-compact-title] {
  flex: 1 1 auto !important;
  margin-left: var(--fi-compact-ml, 0px) !important;
  flex-direction: row !important;
  align-items: center !important;
  min-width: 0 !important;
  height: ${HEADER_HEIGHT}px !important;
  padding: 0 14px 0 12px !important;
  ${chip}
}
${row} [data-fi-compact-title] > div:has([data-testid="workspace-header-subtitle"]) { display: none !important; }
${row} [data-fi-compact-title] [data-testid="workspace-header-title"] { font-weight: 600 !important; min-width: 0 !important; flex: 1 1 auto !important; }
${row} [data-fi-compact-title] [data-fi-project-icon] { display: flex !important; flex: 0 0 auto !important; margin-right: 8px !important; }
${row} [data-fi-compact-actions][data-fi-compact-actions] {
  flex: 0 0 auto !important;
  height: ${HEADER_HEIGHT}px !important;
  padding: 0 5px !important;
  gap: 2px !important;
  ${chip}
}
/* Tabs sit concentric in the island's rounded corner: as far from the top as from the side, with
   their corners following the island's. */
${row} [data-testid="workspace-tabs-row"][data-testid="workspace-tabs-row"] {
  height: ${TAB_ROW_HEIGHT}px !important;
  box-sizing: border-box !important;
  padding: ${TAB_INSET - 4}px ${TAB_INSET - 6}px 0 ${TAB_INSET - 6}px !important;
}
${row} [data-testid="workspace-tabs-row"] button[data-testid^="workspace-tab-"] { border-radius: ${Math.max(6, radius - TAB_INSET)}px !important; }
${row} [data-testid="workspace-split-resize-handle"] { background-color: transparent !important; }`;
}

/* ---------------- Files panel ---------------- */

const TAGS = ["data-fi-float", "data-fi-header", "data-fi-header-row", "data-fi-title-chip", "data-fi-spacer", "data-fi-header-right-wrap", "data-fi-header-right", "data-fi-actions-start", "data-fi-pane", "data-fi-pane-slot", "data-fi-split-root", "data-fi-body", "data-fi-body-top", "data-fi-body-bottom", "data-fi-edgeless", "data-fi-sea", "data-fi-settings-side", "data-fi-settings-detail", "data-fi-sidebar", "data-fi-clear", "data-fi-divider", "data-fi-main", "data-fi-explorer", "data-fi-titlebar", "data-fi-titlebar-docked", "data-fi-compact-header", "data-fi-compact-wrap", "data-fi-compact-row", "data-fi-compact-title", "data-fi-compact-actions"];
let observer: MutationObserver | null = null;
let floatingHeader = true;
let scheduled = false;

// Within a border's width: the content island keeps a 1px border around the split until cleared.
const sameRect = (a: Rect, b: Rect) =>
  Math.abs(a.x - b.x) <= 2 && Math.abs(a.y - b.y) <= 2 && Math.abs(a.width - b.width) <= 4 && Math.abs(a.height - b.height) <= 4;

/**
 * The files panel has no stable id above its own node, so find its structure at runtime:
 * walk up from [workspace-explorer-sidebar] to the first flex row (the split between the
 * workspace and the panel), tag the panel column, the workspace side and the divider, and clear
 * every wrapper that covers the split exactly (up to and including the content island), so the
 * gap between the two islands shows the sea.
 */
/**
 * Settings is its own full-window screen, outside the workspace shell: a row with the settings
 * sidebar and the detail pane. Both become islands on the sea, like the workspace.
 */
function tagSettings(tags: Map<DomElement, string>) {
  // Detail pages (a provider, a project) keep the previous settings screen mounted but hidden;
  // take the visible sidebar.
  const sides = document?.querySelectorAll('[data-testid="settings-sidebar"]') ?? [];
  let side: DomElement | null = null;
  for (let i = 0; i < sides.length; i += 1) if (sides[i].getBoundingClientRect().width >= 1) side = sides[i];
  if (!side) return;
  let column = side;
  let row: DomElement | null = null;
  for (let node = side.parentElement; node; node = node.parentElement) {
    const style = getComputedStyle(node);
    if (style.display === "contents") continue;
    if (style.flexDirection === "row" && node.getBoundingClientRect().width > side.getBoundingClientRect().width + 100) {
      row = node;
      break;
    }
    column = node;
  }
  if (!row) return;
  let detail: DomElement | null = null;
  let widest = 0;
  for (let c = 0; c < row.children.length; c += 1) {
    const child = row.children[c];
    if (child.contains(side)) continue;
    const width = child.getBoundingClientRect().width;
    if (width > widest) {
      detail = child;
      widest = width;
    }
  }
  if (!detail) return;
  tags.set(column === side ? side : column, "data-fi-settings-side");
  tags.set(detail, "data-fi-settings-detail");
  tagEdgeless(column === side ? side : column, tags);
  tagEdgeless(detail, tags);
  // The row and the wrappers that fill the window behind it show the sea.
  const rowRect = row.getBoundingClientRect();
  for (let node: DomElement | null = row; node; node = node.parentElement) {
    if (getComputedStyle(node).display === "contents") continue;
    if (!sameRect(node.getBoundingClientRect(), rowRect)) break;
    tags.set(node, "data-fi-sea");
  }
}

/**
 * Paseo draws its own pane separators (e.g. the sidebar's right border) on wrappers that fill an
 * island. Next to the island outline they read as a second border, so they are hidden.
 */
function tagEdgeless(root: DomElement, tags: Map<DomElement, string>) {
  const rect = root.getBoundingClientRect();
  let level: DomElement[] = [root];
  for (let depth = 0; depth < 12 && level.length; depth += 1) {
    const next: DomElement[] = [];
    for (const node of level) {
      for (let c = 0; c < node.children.length; c += 1) {
        const child = node.children[c];
        if (getComputedStyle(child).display === "contents") {
          next.push(child);
          continue;
        }
        if (!sameRect(child.getBoundingClientRect(), rect)) continue;
        if (!tags.has(child)) tags.set(child, "data-fi-edgeless");
        next.push(child);
      }
    }
    level = next;
  }
}

/** Sets a CSS variable only when it changes, so the tag observer does not loop. */
function setVar(el: DomElement, name: string, value: string | null) {
  const style = (el as unknown as { style: { getPropertyValue(n: string): string; setProperty(n: string, v: string): void; removeProperty(n: string): void } }).style;
  if (value === null) {
    if (style.getPropertyValue(name)) style.removeProperty(name);
  } else if (style.getPropertyValue(name) !== value) style.setProperty(name, value);
}

const RIGHT_SIDE = '[data-testid="workspace-explorer-toggle"], [data-testid="changes-primary-cta"], [data-testid="workspace-open-in-editor-primary"], [role="toolbar"]';

/** DOM calls the minimal DomElement type leaves out; used for the copied project icon only. */
interface NodeOps {
  textContent: string | null;
  innerHTML: string;
  outerHTML: string;
  offsetParent: DomElement | null;
  cloneNode(deep: boolean): NodeOps;
  setAttribute(name: string, value: string): void;
  getAttribute(name: string): string | null;
  removeAttribute(name: string): void;
  insertBefore(node: NodeOps, before: NodeOps | null): void;
  remove(): void;
  firstChild: NodeOps | null;
}
const ops = (el: DomElement) => el as unknown as NodeOps;

/**
 * The title island shows the project as its icon instead of its name: a copy of the icon from the
 * project's sidebar group (letter tile or image), placed before the title. Without a sidebar group
 * to copy from, Paseo's project name stays.
 */
// Paseo renames the slot while the project has a status; the icon is the box's first child, the
// status badge (left out here) its second.
function iconIn(
  root: DomElement,
  selector = '[data-testid="project-icon-only"], [data-testid^="project-status-indicator-"]',
): DomElement | undefined {
  const slot = root.querySelectorAll(selector)[0];
  return slot?.children[0]?.children[0];
}
function workspaceKey(): string | null {
  const match = /\/h\/([^/]+)\/workspace\/([^/?#]+)/.exec(typeof location === "undefined" ? "" : location.pathname + (location.hash ?? ""));
  return match ? `${decodeURIComponent(match[1])}/${decodeURIComponent(match[2])}` : null;
}
function syncProjectIcon(header: DomElement, title: DomElement) {
  const subtitle = header.querySelectorAll('[data-testid="workspace-header-subtitle"]')[0];
  const name = subtitle ? (ops(subtitle).textContent ?? "").trim() : "";
  const holder = title.parentElement;
  if (!holder) return;
  const existing = holder.querySelectorAll(":scope > [data-fi-project-icon]")[0];
  let source: DomElement | undefined;
  // Best source: the group around the selected workspace row. Paseo leaves the project name out of
  // the header when it only repeats the workspace name, and the sidebar may name it differently.
  const selected = document?.querySelectorAll('[data-testid^="sidebar-workspace-row-"][aria-selected="true"]') ?? [];
  for (let i = 0; i < selected.length && !source; i += 1) {
    // Sidebar grouped by status: every row carries its own project icon.
    source = iconIn(selected[i], '[data-testid^="sidebar-row-project-icon-"]');
    // Grouped by project: the icon sits in the group's header row.
    const group = source ? null : (selected[i] as unknown as { closest(sel: string): DomElement | null }).closest('[role="group"]');
    if (group) source = iconIn(group);
  }
  if (!source && name) {
    const groups = document?.querySelectorAll('[role="group"][aria-label]') ?? [];
    for (let i = 0; i < groups.length && !source; i += 1) {
      if (groups[i].getAttribute("aria-label") === name) source = iconIn(groups[i]);
    }
  }
  // With the sidebar closed its groups are gone; use the icon remembered for this workspace.
  const key = workspaceKey() ?? name;
  const html = source ? ops(source).outerHTML : key ? (iconCache()[key] ?? null) : null;
  if (source && key && iconCache()[key] !== html) rememberIcon(key, html as string);
  if (!html) {
    if (existing) ops(existing).remove();
    return;
  }
  if (existing && existing.getAttribute("data-fi-project-icon") === (key ?? "") && ops(existing).innerHTML === html) return;
  if (existing) ops(existing).remove();
  const copy = (document as unknown as { createElement(tag: string): NodeOps }).createElement("div");
  copy.innerHTML = html;
  copy.setAttribute("data-fi-project-icon", key ?? "");
  copy.setAttribute("aria-hidden", "true");
  ops(holder).insertBefore(copy, ops(holder).firstChild);
}

const ICONS_KEY = "@paseo-floating-islands:project-icons";
let icons: Record<string, string> | null = null;
function iconCache(): Record<string, string> {
  if (icons) return icons;
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(ICONS_KEY) ?? "{}");
    icons = parsed && typeof parsed === "object" ? (parsed as Record<string, string>) : {};
  } catch {
    icons = {};
  }
  return icons;
}
function rememberIcon(name: string, html: string) {
  const cache = iconCache();
  cache[name] = html;
  // Small and bounded: letter tiles and image tags only.
  const names = Object.keys(cache);
  if (names.length > 60) delete cache[names[0]];
  try {
    localStorage.setItem(ICONS_KEY, JSON.stringify(cache));
  } catch {}
}

function removeProjectIcons() {
  const copies = document?.querySelectorAll("[data-fi-project-icon]") ?? [];
  for (let i = 0; i < copies.length; i += 1) ops(copies[i]).remove();
}

/** See headerCss. */
function tagHeader(shell: DomElement, tags: Map<DomElement, string>) {
  const headers = shell.querySelectorAll('[data-testid="composer-dock-header"]');
  for (let i = 0; i < headers.length; i += 1) {
    const header = headers[i];
    if (header.getBoundingClientRect().width < 1) continue;
    const title = header.querySelectorAll('[data-testid="workspace-header-title"]')[0];
    if (!title) continue;
    // The row that holds both the title group and the buttons on the right.
    let row: DomElement | null = title.parentElement;
    let titleChild: DomElement = title;
    while (row && row !== header && !row.querySelectorAll(RIGHT_SIDE).length) {
      titleChild = row;
      row = row.parentElement;
    }
    if (!row || row === header) continue;
    let right: DomElement | null = null;
    for (let c = 0; c < row.children.length; c += 1) {
      const child = row.children[c];
      if (child !== titleChild && child.querySelectorAll(RIGHT_SIDE).length) right = child;
    }
    if (!right) continue;
    // Down through single-child wrappers to the element that lays the buttons out; the wrappers
    // take the room the title leaves.
    while (right.children.length === 1 && right.children[0].querySelectorAll(RIGHT_SIDE).length) {
      tags.set(right, "data-fi-header-right-wrap");
      right = right.children[0];
    }
    tags.set(header, "data-fi-header");
    // The title island lines up with the panels below. Paseo pads the row 12px, or more to make
    // room for the macOS window buttons; then the island starts after the window-level sidebar
    // toggle that sits there, so the toggle never lands on top of it.
    const padLeft = parseFloat((getComputedStyle(row) as unknown as { paddingLeft: string }).paddingLeft) || 0;
    const rowRect = row.getBoundingClientRect();
    let chipLeft = rowRect.x;
    if (padLeft > 16) {
      chipLeft = rowRect.x + padLeft;
      const toggles = document?.querySelectorAll('[data-testid="menu-button"]') ?? [];
      for (let t = 0; t < toggles.length; t += 1) {
        const b = toggles[t].getBoundingClientRect();
        const overlapsRow = b.width > 0 && b.y < rowRect.y + rowRect.height + 8 && b.y + b.height > rowRect.y - 8;
        if (overlapsRow && b.x < rowRect.x + rowRect.width / 2) chipLeft = Math.max(chipLeft, b.x + b.width + 8);
      }
    }
    tags.set(row, "data-fi-header-row");
    tags.set(titleChild, "data-fi-title-chip");
    setVar(row, "--fi-chip-ml", `${Math.round(chipLeft - (rowRect.x + padLeft))}px`);
    syncProjectIcon(header, title);
    // Paseo keeps an empty spacer in the title group for the window-level sidebar toggle; the
    // island already starts after that toggle.
    for (let c = 0; c < titleChild.children.length; c += 1) {
      const child = titleChild.children[c];
      if (child.contains(title)) continue;
      const empty = !(ops(child).textContent ?? "").trim() && !child.querySelectorAll("svg, img, button").length;
      if (empty) tags.set(child, "data-fi-spacer");
    }
    tags.set(right, "data-fi-header-right");
    // Wrappers between the header and its row are see-through, as are Paseo's bottom rules.
    for (let node = row.parentElement; node && node !== header; node = node.parentElement) tags.set(node, "data-fi-float");
    const inside = header.querySelectorAll("div");
    const headerWidth = header.getBoundingClientRect().width;
    for (let d = 0; d < inside.length; d += 1) {
      const el = inside[d];
      if (tags.has(el)) continue;
      if (el.getBoundingClientRect().width >= headerWidth * 0.9 && parseFloat(getComputedStyle(el).borderBottomWidth) > 0) {
        tags.set(el, "data-fi-edgeless");
      }
    }
    // Paseo's buttons after the switcher toolbar: one island from the first to the last.
    const buttons: DomElement[] = [];
    for (let c = 0; c < right.children.length; c += 1) {
      const child = right.children[c];
      if (child.getAttribute("role") === "toolbar" || child.querySelectorAll('[role="toolbar"]').length) continue;
      const rect = child.getBoundingClientRect();
      if (rect.width > 0 && getComputedStyle(child).position !== "absolute") buttons.push(child);
    }
    if (buttons.length) {
      tags.set(buttons[0], "data-fi-actions-start");
      // Measured without its own margin, so the value settles after one pass.
      const left = buttons[0].getBoundingClientRect().x - right.getBoundingClientRect().x;
      setVar(right, "--fi-actions-left", `${Math.round(left - 6)}px`);
    } else setVar(right, "--fi-actions-left", null);
    dockTitlebarToggle(buttons[buttons.length - 1], tags);
  }
}

/**
 * macOS desktop: the header only holds an empty slot for the files panel toggle; the real toggle
 * floats in the window's title bar. Put that toggle exactly over its slot, so it sits inside the
 * buttons island instead of beside it.
 */
function dockTitlebarToggle(last: DomElement | undefined, tags: Map<DomElement, string>) {
  if (!last || last.children.length || (ops(last).textContent ?? "").trim()) return;
  const slot = last.getBoundingClientRect();
  if (slot.width < 1) return;
  for (const [node, tag] of tags) {
    if (tag !== "data-fi-titlebar" || node.getBoundingClientRect().width < 1) continue;
    const parent = ops(node).offsetParent;
    if (!parent) continue;
    const box = parent.getBoundingClientRect();
    tags.set(node, "data-fi-titlebar-docked");
    setVar(node, "--fi-tb-top", `${Math.round(slot.y - box.y)}px`);
    setVar(node, "--fi-tb-right", `${Math.round(box.x + box.width - (slot.x + slot.width))}px`);
    setVar(node, "--fi-tb-height", `${Math.round(slot.height)}px`);
  }
}

/**
 * A pane narrower than Paseo's compact width shows the compact header inside the pane: title with
 * the project name under it, then the tab count and ⋯ buttons. It becomes the same pair of islands
 * as the full header, above the pane's island.
 */
function tagCompactHeader(shell: DomElement, tags: Map<DomElement, string>) {
  const titles = shell.querySelectorAll('[data-testid="workspace-header-title"]');
  for (let i = 0; i < titles.length; i += 1) {
    const title = titles[i];
    if (title.getBoundingClientRect().width < 1) continue;
    let headerChild: DomElement | null = null;
    for (let node = title.parentElement; node; node = node.parentElement) {
      const parent = node.parentElement;
      if (!parent) break;
      if (parent.getAttribute("data-testid") === "composer-dock-header") break;
      if (tags.get(parent) === "data-fi-pane") {
        headerChild = node;
        break;
      }
    }
    if (!headerChild || headerChild.querySelectorAll('[data-testid="composer-dock-header"]').length) continue;
    const group = title.parentElement;
    const row = group?.parentElement;
    if (!group || !row || row === headerChild) continue;
    tags.set(headerChild, "data-fi-compact-header");
    for (let node = row.parentElement; node && node !== headerChild; node = node.parentElement) tags.set(node, "data-fi-compact-wrap");
    tags.set(row, "data-fi-compact-row");
    tags.set(group, "data-fi-compact-title");
    // With the sidebar closed the macOS window buttons and the window-level sidebar toggle sit over
    // the pane's top left corner; the title island starts after them.
    const rowRect = row.getBoundingClientRect();
    let chipLeft = rowRect.x;
    const toggles = document?.querySelectorAll('[data-testid="menu-button"]') ?? [];
    for (let t = 0; t < toggles.length; t += 1) {
      const b = toggles[t].getBoundingClientRect();
      const overlapsRow = b.width > 0 && b.y < rowRect.y + rowRect.height + 8 && b.y + b.height > rowRect.y - 8;
      if (overlapsRow && b.x + b.width > rowRect.x - 8 && b.x < rowRect.x + rowRect.width / 2) chipLeft = Math.max(chipLeft, b.x + b.width + 8);
    }
    setVar(row, "--fi-compact-ml", `${Math.round(chipLeft - rowRect.x)}px`);
    for (let c = 0; c < row.children.length; c += 1) {
      const child = row.children[c];
      if (child !== group && child.querySelectorAll("button").length && child.getBoundingClientRect().width > 0) tags.set(child, "data-fi-compact-actions");
    }
    syncProjectIcon(headerChild, title);
  }
}

/** See headerCss. */
function tagPanes(shell: DomElement, tags: Map<DomElement, string>) {
  const panes = shell.querySelectorAll('[data-testid^="workspace-pane-"]');
  for (let i = 0; i < panes.length; i += 1) {
    const pane = panes[i];
    const paneRect = pane.getBoundingClientRect();
    if (paneRect.width < 1) continue;
    tags.set(pane, "data-fi-pane");
    // In-flow children, minus the desktop app's header; the first and last get the round corners.
    const parts: DomElement[] = [];
    let headerChild: DomElement | null = null;
    for (let c = 0; c < pane.children.length; c += 1) {
      const child = pane.children[c];
      const compactHeader = !child.querySelectorAll('[data-testid="workspace-tabs-row"]').length && child.querySelectorAll('[data-testid="workspace-header-title"]').length > 0;
      if (compactHeader || child.getAttribute("data-testid") === "composer-dock-header" || child.querySelectorAll('[data-testid="composer-dock-header"]').length) {
        if (!child.querySelectorAll('[data-testid="workspace-tabs-row"]').length) {
          headerChild = child;
          continue;
        }
      }
      const style = getComputedStyle(child);
      if (style.position === "absolute" || style.position === "fixed" || child.getBoundingClientRect().height < 1) continue;
      parts.push(child);
    }
    if (parts.length) {
      tags.set(parts[0], "data-fi-body-top");
      if (parts.length > 1) tags.set(parts[parts.length - 1], "data-fi-body-bottom");
      else tags.set(parts[0], "data-fi-body");
    }
    setVar(pane, "--fi-pane-top", headerChild && parts.length ? `${Math.round(parts[0].getBoundingClientRect().y - paneRect.y)}px` : null);
    // Up to the shell row everything is see-through; the split's root group reaches past the
    // outer pane padding, so pane edges line up with the sidebar and the files panel.
    let outerSlot: DomElement | null = null;
    for (let node = pane.parentElement; node && node !== shell; node = node.parentElement) {
      if (node.querySelectorAll(':scope > [data-testid="leading-region-slot"]').length) break;
      if (node.getAttribute("data-testid") === "split-group-child") outerSlot = node;
      if (tags.has(node) && !SEE_THROUGH.has(tags.get(node) ?? "")) continue;
      if (getComputedStyle(node).display === "contents") continue;
      tags.set(node, "data-fi-float");
    }
    let root = outerSlot?.parentElement ?? null;
    while (root && getComputedStyle(root).display === "contents") root = root.parentElement;
    if (root) tags.set(root, "data-fi-split-root");
  }
  for (let i = 0; i < panes.length; i += 1) {
    if (tags.get(panes[i]) !== "data-fi-pane") continue;
    let slot = panes[i].parentElement;
    for (let depth = 0; slot && depth < 3 && slot.getAttribute("data-testid") !== "split-group-child"; depth += 1) slot = slot.parentElement;
    if (slot?.getAttribute("data-testid") === "split-group-child") tags.set(slot, "data-fi-pane-slot");
  }
}
const SEE_THROUGH = new Set(["data-fi-main", "data-fi-clear", "data-fi-edgeless", "data-fi-float"]);

function computeTags(): Map<DomElement, string> {
  const tags = new Map<DomElement, string>();
  if (!document) return tags;
  tagSettings(tags);
  const shell = document.querySelector('[data-testid="wide-shell"]');
  if (!shell) return tags;
  // The sidebar slot is docked beside the workspace while open. Closed, it becomes an absolute
  // overlay layer over the whole window, which must not get an island frame.
  const slot = shell.querySelectorAll('[data-testid="leading-region-slot"]')[0] ?? null;
  if (slot && getComputedStyle(slot).position !== "absolute" && slot.getBoundingClientRect().width > 0) {
    tags.set(slot, "data-fi-sidebar");
    tagEdgeless(slot, tags);
  }
  // Desktop app: the files panel toggle lives in an absolute title-bar slot 4px from the right
  // edge, which lands on the island's rounded corner. Tag that slot so it can move inward.
  const toggles = shell.querySelectorAll('[data-testid="workspace-explorer-toggle"]');
  for (let i = 0; i < toggles.length; i += 1) {
    let node = toggles[i].parentElement;
    for (let depth = 0; node && depth < 3; depth += 1, node = node.parentElement) {
      if (getComputedStyle(node).position === "absolute") {
        tags.set(node, "data-fi-titlebar");
        break;
      }
    }
  }
  const explorers = shell.querySelectorAll('[data-testid="workspace-explorer-sidebar"]');
  for (let i = 0; i < explorers.length; i += 1) {
    const explorer = explorers[i];
    const explorerRect = explorer.getBoundingClientRect();
    if (explorerRect.width < 1) continue;
    let column = explorer;
    let split: DomElement | null = null;
    for (let node = explorer.parentElement; node && node !== shell; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (style.display === "contents") continue;
      if (style.flexDirection === "row" && node.getBoundingClientRect().width > explorerRect.width + 40) {
        split = node;
        break;
      }
      column = node;
    }
    if (!split) continue;
    // The workspace side is the widest in-flow child. The desktop app also puts absolutely
    // positioned layers here (the title-bar toggle slot, drag overlays); skip those.
    let main: DomElement | null = null;
    let mainWidth = 0;
    for (let c = 0; c < split.children.length; c += 1) {
      const child = split.children[c];
      if (child.contains(explorer)) continue;
      const position = getComputedStyle(child).position;
      if (position === "absolute" || position === "fixed") continue;
      const width = child.getBoundingClientRect().width;
      if (width > 0 && width <= 2) tags.set(child, "data-fi-divider");
      else if (width > mainWidth) {
        main = child;
        mainWidth = width;
      }
    }
    if (!main) continue;
    tags.set(main, "data-fi-main");
    tags.set(column, "data-fi-explorer");
    tagEdgeless(main, tags);
    tagEdgeless(column, tags);
    const splitRect = split.getBoundingClientRect();
    for (let node: DomElement | null = split; node && node !== shell; node = node.parentElement) {
      if (getComputedStyle(node).display === "contents") continue;
      if (!sameRect(node.getBoundingClientRect(), splitRect)) break;
      tags.set(node, "data-fi-clear");
      // Full-size absolute layers next to the panels (the desktop app's title-bar drag surface)
      // would fill the gap between the islands; clear those too.
      for (let c = 0; c < node.children.length; c += 1) {
        const child = node.children[c];
        if (tags.has(child) || child.contains(explorer)) continue;
        const position = getComputedStyle(child).position;
        if ((position === "absolute" || position === "fixed") && sameRect(child.getBoundingClientRect(), splitRect)) {
          tags.set(child, "data-fi-clear");
        }
      }
    }
  }
  if (floatingHeader) {
    tagPanes(shell, tags);
    tagHeader(shell, tags);
    tagCompactHeader(shell, tags);
  } else removeProjectIcons();
  return tags;
}

function applyTags() {
  scheduled = false;
  if (!document) return;
  const next = computeTags();
  for (const tag of TAGS) {
    const tagged = document.querySelectorAll(`[${tag}]`);
    for (let i = 0; i < tagged.length; i += 1) if (next.get(tagged[i]) !== tag) tagged[i].removeAttribute(tag);
  }
  for (const [node, tag] of next) if (node.getAttribute(tag) === null) node.setAttribute(tag, "");
}

function scheduleTags() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(applyTags);
}

function startTagging() {
  if (observer || !document) return;
  observer = new MutationObserver(scheduleTags);
  // Opening and closing panels can change only styles, so watch those too.
  observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["style", "class"] });
  scheduleTags();
}

function stopTagging() {
  observer?.disconnect();
  observer = null;
  removeProjectIcons();
  if (!document) return;
  for (const tag of TAGS) {
    const tagged = document.querySelectorAll(`[${tag}]`);
    for (let i = 0; i < tagged.length; i += 1) tagged[i].removeAttribute(tag);
  }
}

/** Applies or removes the island layer. No-op outside the web/Electron client. */
export function setIslands(enabled: boolean, spacing: Spacing, palette: IslandPalette, panes = true) {
  if (Platform.OS !== "web" || typeof document === "undefined") return;
  floatingHeader = panes;
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ enabled, spacing, palette, panes }));
  } catch {}
  let style = document.getElementById(STYLE_ID);
  if (!enabled) {
    if (style) setTrafficLightOffset(PASEO_TRAFFIC_LIGHT_OFFSET);
    style?.remove();
    stopTagging();
    return;
  }
  if (!style) {
    style = document.createElement("style");
    style.id = STYLE_ID;
    document.head.appendChild(style);
  }
  style.textContent = css(spacing, palette, panes);
  scheduleTags();
  setTrafficLightOffset(ISLAND_TRAFFIC_LIGHT_OFFSET);
  startTagging();
}

const CACHE_KEY = "@paseo-floating-islands:last-islands";
declare const localStorage: { getItem(key: string): string | null; setItem(key: string, value: string): void };

/**
 * Re-applies the last island config at plugin load. The live sync sits in the sidebar, which is not
 * mounted when the app starts on a full-window page such as Settings.
 */
export function restoreIslandsFromCache() {
  if (Platform.OS !== "web" || typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return;
    const cached = JSON.parse(raw) as { enabled?: boolean; spacing?: Spacing; palette?: IslandPalette; panes?: boolean };
    if (!cached.enabled || !cached.palette || !(cached.spacing && cached.spacing in GAPS)) return;
    setIslands(true, cached.spacing, cached.palette, cached.panes ?? true);
  } catch {}
}

/* ---------------- Paseo's Command Center (Cmd+K) ---------------- */

const DIALOG_STYLE_ID = "paseo-floating-islands-dialogs";

/**
 * Centers Paseo's Command Center in the window, like the New workspace dialog, and gives it the
 * same corners and shadow. Keyed to its stable `command-center-panel` test id; independent of
 * the island layout setting.
 */
export function installDialogStyle(): () => void {
  if (Platform.OS !== "web" || typeof document === "undefined") return () => {};
  let style = document.getElementById(DIALOG_STYLE_ID);
  if (!style) {
    style = document.createElement("style");
    style.id = DIALOG_STYLE_ID;
    document.head.appendChild(style);
  }
  style.textContent = `
div:has(> [data-testid="command-center-panel"]) {
  justify-content: center !important;
  padding-top: 0 !important;
}
[data-testid="command-center-panel"] {
  border-radius: 16px !important;
  box-shadow: 0 16px 40px rgba(0,0,0,.28) !important;
}`;
  return () => document?.getElementById(DIALOG_STYLE_ID)?.remove();
}

export function removeIslands() {
  if (Platform.OS !== "web" || typeof document === "undefined") return;
  if (document.getElementById(STYLE_ID)) setTrafficLightOffset(PASEO_TRAFFIC_LIGHT_OFFSET);
  document.getElementById(STYLE_ID)?.remove();
  stopTagging();
}

/**
 * The workspace on screen, read from the web route `/h/<server>/workspace/<id>` (ids that are not
 * URL-safe are `b64_` + base64url). Returns null on native, where the caller falls back to recency.
 */
export function activeWorkspaceIdFromRoute(): string | null {
  if (Platform.OS !== "web" || typeof location === "undefined") return null;
  const match = /^\/h\/[^/]+\/workspace\/([^/?#]+)/.exec(location.pathname);
  if (!match) return null;
  try {
    const segment = decodeURIComponent(match[1]);
    if (!segment.startsWith("b64_")) return segment;
    const b64 = segment.slice(4).replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
    return decodeURIComponent(Array.from(binary, (c) => "%" + c.charCodeAt(0).toString(16).padStart(2, "0")).join(""));
  } catch {
    return null;
  }
}
