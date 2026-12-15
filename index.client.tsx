import type { PluginClientContext } from "@getpaseo/plugin/client";
import { NewWorkspaceScreen, NewWorkspaceSidebarItem } from "./client/host";
import { IslandSettingsScreen } from "./client/settings-screen";
import { bindClient, openNewWorkspace } from "./client/store";
import { addIslandThemes } from "./client/themes";
import { installDialogStyle, removeIslands, restoreIslandsFromCache } from "./client/web";

export default function contribute(client: PluginClientContext) {
  bindClient(client);
  restoreIslandsFromCache();
  const removers = [
    client.addScreen({ id: "new", title: "New workspace", Component: NewWorkspaceScreen }),
    // Invisible: it only hosts the dialog. Paseo's own + button opens it.
    client.addSidebarHeaderItem({ id: "new-workspace", title: "New workspace (floating)", Component: NewWorkspaceSidebarItem }),
    client.addSettingsScreen({ id: "islands", title: "Floating islands", icon: "Sailboat", Component: IslandSettingsScreen }),

    client.addAction({
      id: "workspace.new",
      title: "New workspace (floating dialog)",
      icon: "SquarePlus",
      context: "global",
      run: () => openNewWorkspace(),
    }),
    // Paseo's own Cmd+N is registered first; the takeover clears it in Paseo's stored shortcuts.
    client.addKeybinding({ action: "workspace.new", combo: "Mod+N" }),

    // Cmd+P inside the dialog picks the project. Scoped to the dialog, so it outranks Paseo's global
    // Cmd+P only while the dialog is open; the composer handles it with useActionHandler.
    client.addAction({ id: "workspace.pick-project", title: "Pick project in New workspace dialog", icon: "FolderOpen", context: "global" }),
    client.addKeybinding({ action: "workspace.pick-project", combo: "Mod+P", when: { scope: "new-workspace" } }),

    client.addCommandCenterItem({ id: "new-workspace", action: "workspace.new", keywords: ["create", "worktree", "floating"] }),
    client.addCommandCenterItem({
      id: "new-workspace-here",
      title: "New workspace in this project",
      icon: "SquarePlus",
      context: "workspace",
      keywords: ["create", "worktree", "floating"],
      onSelect: ({ workspace }) => openNewWorkspace(workspace.projectId),
    }),

    addIslandThemes(client),
    installDialogStyle(),
  ];
  return () => {
    for (const remove of removers.reverse()) void remove();
    removeIslands();
    bindClient(null);
  };
}
