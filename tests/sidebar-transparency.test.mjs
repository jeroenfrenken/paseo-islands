import assert from "node:assert/strict";
import test from "node:test";
import { settingsSidebarCss, sidebarCss } from "../client/sidebar.ts";

const row = '[data-testid="wide-shell"] div:has(> [data-testid="leading-region-slot"])';
const css = sidebarCss(row, 10, 10, 16, "#e6e9ee");
const slot = css.slice(css.indexOf(`${row} > [data-fi-sidebar] {`), css.indexOf("}", css.indexOf(`${row} > [data-fi-sidebar] {`)) + 1);

test("the docked sidebar slot has no fill, outline or shadow of its own", () => {
  assert.match(slot, /background-color: transparent !important;/);
  assert.match(slot, /box-shadow: none !important;/);
  assert.match(slot, /border: 0 !important;/);
  assert.doesNotMatch(slot, /box-shadow: 0 0 0 1px/);
  assert.doesNotMatch(slot, /0 6px 20px/);
});

test("sidebar position, width and spacing stay untouched", () => {
  assert.match(slot, /margin: 10px 0 10px 10px !important;/);
  assert.match(slot, /border-radius: 16px !important;/);
  assert.match(slot, /box-sizing: border-box !important;/);
  assert.match(slot, /overflow: hidden !important;/);
});

test("sidebar surface layers and right dock divider are see-through, rows are not touched", () => {
  assert.match(css, /\[data-fi-sidebar\] \[data-fi-edgeless\] \{\s*background-color: transparent !important;\s*border-color: transparent !important;\s*box-shadow: none !important;/);
  assert.match(css, /\[data-fi-sidebar\] \[data-testid="dock-divider-right"\] \{\s*background-color: transparent !important;/);
  assert.doesNotMatch(css, /sidebar-workspace-row|sidebarHover|sidebarSelected/);
  assert.doesNotMatch(css, /data-fi-main|data-fi-explorer|settings-side|data-fi-sea/);
});

test("the sidebar top scroll fade uses the window background instead of the old surface", () => {
  assert.match(
    css,
    /\[data-fi-sidebar\] \[data-testid="sidebar-top-scrim"\] stop \{\s*stop-color: #e6e9ee !important;/,
  );
  // Row trailing scrims fade over the row's own selected background, so they stay untouched.
  assert.doesNotMatch(css, /sidebar-workspace-trailing-scrim/);
  // The gradient still fades out; only its colour changes.
  assert.doesNotMatch(css, /stop-opacity/);
});

test("the Settings navigation reuses the ghost sidebar styling without touching its rows or detail pane", () => {
  const settings = settingsSidebarCss(10, 10, 16, "#0c0d10");
  const nav = settings.slice(0, settings.indexOf("}") + 1);
  assert.match(nav, /^\[data-fi-settings-side\] \{/);
  assert.match(nav, /margin: 10px 0 10px 10px !important;/);
  assert.match(nav, /background-color: transparent !important;/);
  assert.match(nav, /box-shadow: none !important;/);
  assert.match(nav, /border: 0 !important;/);
  assert.doesNotMatch(nav, /0 0 0 1px|0 6px 20px/);
  assert.match(settings, /\[data-fi-settings-side\] \[data-fi-edgeless\] \{\s*background-color: transparent !important;\s*border-color: transparent !important;\s*box-shadow: none !important;/);
  assert.match(settings, /\[data-fi-settings-side\] \[data-testid="sidebar-top-scrim"\] stop \{\s*stop-color: #0c0d10 !important;/);
  // Rows, back button, section headers and the detail pane keep their own styling.
  assert.doesNotMatch(settings, /settings-section-|settings-back-to-workspace|settings-sidebar-scroll-body|settings-detail-pane|data-fi-settings-detail|sidebar-workspace-row/);
});
