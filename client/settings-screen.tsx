import { type PluginSurfaceProps, useSettings } from "@getpaseo/plugin/client";
import { SettingsCard, SettingsRow, SettingsSection, SettingsSelect, SettingsSwitch, Shortcut } from "@getpaseo/plugin/client/ui";
import { Text } from "react-native";
import { islandSettings, type Spacing } from "../shared/settings";

export function IslandSettingsScreen({ theme }: PluginSurfaceProps) {
  const settings = useSettings(islandSettings);
  if (settings.status !== "ready") {
    return <Text style={{ color: theme.colors.foregroundMuted }}>{settings.status === "loading" ? "Loading…" : settings.error}</Text>;
  }
  const { values, revision } = settings;
  return (
    <>
      <SettingsSection title="Islands">
        <SettingsCard>
          <SettingsSwitch
            label="Floating islands layout"
            hint="Desktop and browser windows only. Turns the sidebar, the workspace and the files panel into rounded, lifted panels."
            value={values.islands}
            onValueChange={(islands) => void settings.save({ ...values, islands }, revision)}
          />
          <SettingsSelect<Spacing>
            label="Spacing"
            value={values.spacing}
            disabled={!values.islands}
            options={[
              { value: "snug", label: "Snug" },
              { value: "comfortable", label: "Comfortable" },
              { value: "airy", label: "Airy" },
            ]}
            onValueChange={(spacing) => void settings.save({ ...values, spacing }, revision)}
          />
          <SettingsSwitch
            label="Floating header and panes"
            hint="The workspace title, buttons for your last-used workspaces and the header buttons float as small islands on top; every pane of a split is its own island."
            value={values.floatingHeader}
            disabled={!values.islands}
            onValueChange={(floatingHeader) => void settings.save({ ...values, floatingHeader }, revision)}
          />
        </SettingsCard>
      </SettingsSection>
      <SettingsSection title="New workspace dialog">
        <SettingsCard>
          <SettingsSwitch
            label="Replace Paseo's New workspace"
            hint="Cmd+N, the + in the sidebar and a project's New workspace row open this dialog instead of the New workspace page. Paseo's own Cmd+N is switched off in Settings → Shortcuts; after turning this off it comes back the next time Paseo starts."
            value={values.takeOver}
            onValueChange={(takeOver) => void settings.save({ ...values, takeOver }, revision)}
          />
          <SettingsRow label="Shortcut" hint="Change it in Settings → Shortcuts.">
            <Shortcut action="workspace.new" />
          </SettingsRow>
        </SettingsCard>
      </SettingsSection>
    </>
  );
}
