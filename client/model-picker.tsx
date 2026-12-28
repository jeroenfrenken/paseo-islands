import type { PluginHostProps } from "@getpaseo/plugin/client";
import { Icon, ProviderIcon, ScrollView, TextInput } from "@getpaseo/plugin/client/ui";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, type TextInput as NativeTextInput, Pressable, type PressableStateCallbackType, Text, View } from "react-native";
import { highlight } from "./hover";
import { modelDetail, modelKey, orderProviders, type PickerItem, type PickerProfile, type PickerProvider, profileItems, providerItems, searchItems } from "./picker-rules";

type Theme = PluginHostProps["theme"];
type PressState = PressableStateCallbackType & { hovered?: boolean };

const PROFILES = "profiles";

/** Paseo stores a profile's icon as one of these keys. An unknown key draws the provider's icon. */
const PROFILE_ICONS: Record<string, string> = {
  code: "Code", terminal: "Terminal", bug: "Bug", wrench: "Wrench", hammer: "Hammer",
  flask: "FlaskConical", testTube: "TestTube", microscope: "Microscope", search: "Search", eye: "Eye",
  palette: "Palette", feather: "Feather", pencil: "Pencil", fileText: "FileText", book: "BookOpen",
  rocket: "Rocket", package: "Package", boxes: "Boxes", server: "Server", database: "Database",
  cpu: "Cpu", cloud: "Cloud", globe: "Globe", gitBranch: "GitBranch", layers: "Layers",
  compass: "Compass", brain: "Brain", sparkles: "Sparkles", shield: "Shield",
};
const PROFILE_COLORS: Record<string, string> = {
  violet: "#7a6aa8", sky: "#3d7ea6", emerald: "#388068", orange: "#a4673a", pink: "#b05c80",
  indigo: "#6a70b8", teal: "#368080", red: "#b06260", amber: "#8f7838", blue: "#5179b0",
};

/**
 * Works like Paseo's desktop model picker, which plugins cannot embed: a search field on top, a rail
 * with Profiles and the providers, and the open entry's list. With a single provider there is no
 * rail and profiles sit above its models. Searching covers profiles and every provider at once.
 *
 * Keys: type to search, ↑↓ move, ← to the rail, → or Enter back to the list, Enter picks. Escape is
 * the dialog's (see store).
 */
export function ModelPicker({
  theme,
  providers,
  profiles,
  error,
  selected,
  selectedProfile,
  onSelect,
  onSelectProfile,
  onEditProfiles,
  style,
}: {
  theme: Theme;
  providers: PickerProvider[];
  profiles: PickerProfile[];
  /** Why the providers could not be read, when that failed. */
  error: string | null;
  selected: { provider: string; model: string } | null;
  /** The profile the dialog is set to, if any. */
  selectedProfile: string | null;
  onSelect(provider: string, model: string): void;
  onSelectProfile(profile: PickerProfile): void;
  /** Opens the profiles in Paseo's settings. Absent when that is not possible. */
  onEditProfiles?(): void;
  style?: object;
}) {
  const c = theme.colors;
  const s = useMemo(() => styles(theme), [theme]);
  const searchRef = useRef<NativeTextInput>(null);
  const [query, setQuery] = useState("");
  const [railChoice, setRailChoice] = useState<string | null>(null);
  const [railFocus, setRailFocus] = useState(false);
  const [folds, setFolds] = useState<Record<string, boolean>>({});
  const [activeKey, setActiveKey] = useState<string | null>(null);

  useEffect(() => {
    const id = setTimeout(() => searchRef.current?.focus(), 0);
    return () => clearTimeout(id);
  }, []);

  const searching = query.trim().length > 0;
  const ordered = useMemo(() => orderProviders(providers), [providers]);
  const twoPanes = ordered.length > 1;
  // Without profiles the entry still leads to the settings, to create the first one.
  const hasProfiles = profiles.length > 0 || !!onEditProfiles;
  const railKeys = [...(hasProfiles ? [PROFILES] : []), ...ordered.map((p) => p.id)];
  const railKey =
    [railChoice, selectedProfile ? PROFILES : null, selected?.provider].find((key) => key != null && railKeys.includes(key)) ??
    (profiles.length > 0 ? PROFILES : ordered[0]?.id) ??
    null;
  const open = twoPanes ? (ordered.find((p) => p.id === railKey) ?? null) : (ordered[0] ?? null);

  // The rows on screen, in order, so the arrow keys walk what the user sees.
  const items: PickerItem[] = useMemo(() => {
    if (searching) return searchItems(query, profiles, ordered);
    const models = open?.status === "ready" ? providerItems(open, selected?.provider === open.id ? selected.model : null, folds[open.id]) : [];
    if (!twoPanes) return [...profileItems(profiles), ...models];
    return open ? models : profileItems(profiles);
  }, [searching, query, profiles, ordered, open, selected?.provider, selected?.model, folds, twoPanes]);

  const inRail = railFocus && twoPanes && !searching;
  const active =
    items.find((item) => item.key === activeKey) ??
    (!searching ? items.find((item) => item.key === `profile:${selectedProfile}`) : undefined) ??
    (!searching && selected ? items.find((item) => item.key === modelKey(selected.provider, selected.model)) : undefined) ??
    items[0] ??
    null;

  const openRail = (key: string) => {
    setRailChoice(key);
    setActiveKey(null);
  };
  const activate = (item: PickerItem) => {
    if (item.kind === "profile") onSelectProfile(item.profile);
    else if (item.kind === "model") onSelect(item.provider.id, item.model.id);
    else {
      setFolds((all) => ({ ...all, [item.provider.id]: !item.open }));
      setActiveKey(item.key);
      searchRef.current?.focus();
    }
  };
  const step = (keys: string[], current: string | null, delta: number) =>
    keys[((current === null ? -1 : keys.indexOf(current)) + delta + keys.length) % keys.length];
  const onKeyPress = (e: { nativeEvent: { key: string }; preventDefault?: () => void }) => {
    const { key } = e.nativeEvent;
    if (key === "ArrowDown" || key === "ArrowUp") {
      e.preventDefault?.();
      const delta = key === "ArrowDown" ? 1 : -1;
      if (inRail) openRail(step(railKeys, railKey, delta));
      else if (items.length > 0) setActiveKey(step(items.map((item) => item.key), active?.key ?? null, delta));
    } else if (key === "ArrowLeft" && twoPanes && !searching) {
      e.preventDefault?.();
      setRailFocus(true);
    } else if ((key === "ArrowRight" || key === "Enter") && inRail) {
      e.preventDefault?.();
      if (items.length > 0) setRailFocus(false);
    } else if (key === "Enter") {
      e.preventDefault?.();
      if (active) activate(active);
    }
  };

  // Always takes its width, so details line up whether or not a row is checked.
  const check = (on: boolean) => <View style={s.check}>{on ? <Icon name="Check" size={14} color={c.foreground} /> : null}</View>;
  const renderItem = (item: PickerItem) => {
    const isActive = !inRail && item.key === active?.key;
    const rowStyle = (state: PressState) => [s.row, highlight(theme, { pressed: state.pressed, hovered: isActive })];
    const hover = () => {
      setRailFocus(false);
      setActiveKey(item.key);
    };
    // The highlight leaves with the pointer and returns to the chosen row.
    const unhover = () => setActiveKey((key) => (key === item.key ? null : key));
    if (item.kind === "fold") {
      return (
        <Pressable key={item.key} accessibilityRole="button" accessibilityLabel={`${item.open ? "Hide" : "Show"} ${item.label.toLowerCase()}`}
          accessibilityState={{ expanded: item.open }} onPress={() => activate(item)} onHoverIn={hover} onHoverOut={unhover} style={rowStyle}>
          <Icon name={item.open ? "ChevronDown" : "ChevronRight"} size={14} color={c.foregroundMuted} />
          <Text style={s.foldLabel}>{item.label} ({item.count})</Text>
        </Pressable>
      );
    }
    if (item.kind === "profile") {
      const { profile } = item;
      const color = (profile.color && PROFILE_COLORS[profile.color]) || c.foregroundMuted;
      const icon = profile.icon ? PROFILE_ICONS[profile.icon] : undefined;
      const isSelected = profile.id === selectedProfile;
      return (
        <Pressable key={item.key} accessibilityRole="menuitem" accessibilityState={{ selected: isSelected }} accessibilityLabel={`Profile ${profile.name}, ${profile.summary}`}
          onPress={() => activate(item)} onHoverIn={hover} onHoverOut={unhover} style={rowStyle}>
          {icon ? <Icon name={icon} size={14} color={color} /> : <ProviderIcon provider={profile.provider} size={14} color={color} />}
          <Text style={[s.rowLabel, isSelected && s.rowLabelSelected]} numberOfLines={1}>{profile.name}</Text>
          <Text style={s.rowDetail} numberOfLines={1}>{profile.detail}</Text>
          {check(isSelected)}
        </Pressable>
      );
    }
    const { provider, model } = item;
    const isSelected = selected?.provider === provider.id && selected.model === model.id;
    const detail = [searching ? provider.label : null, modelDetail(model)].filter(Boolean).join(" · ");
    return (
      <Pressable key={item.key} accessibilityRole="menuitem" accessibilityLabel={`${model.label}${searching ? `, ${provider.label}` : ""}`}
        accessibilityState={{ selected: isSelected }} onPress={() => activate(item)} onHoverIn={hover} onHoverOut={unhover} style={rowStyle}>
        <ProviderIcon provider={provider.id} size={14} color={c.foreground} />
        <Text style={[s.rowLabel, isSelected && s.rowLabelSelected]} numberOfLines={1}>{model.label}</Text>
        {item.tag ? <View style={s.tag}><Text style={s.tagText}>{item.tag}</Text></View> : null}
        <Text style={s.rowDetail} numberOfLines={1}>{detail}</Text>
        {check(isSelected)}
      </Pressable>
    );
  };

  const profileRows = items.filter((item) => item.kind === "profile");
  const otherRows = items.filter((item) => item.kind !== "profile");
  const providerState =
    open?.status === "loading" ? (
      <View style={s.loading}><ActivityIndicator size="small" color={c.foregroundMuted} /></View>
    ) : open?.status === "error" ? (
      <Text style={s.empty}>{open.error ?? `${open.label} could not start.`}</Text>
    ) : open && open.models.length === 0 ? (
      <Text style={s.empty}>No models.</Text>
    ) : null;

  const editProfiles = onEditProfiles ? (
    <Pressable accessibilityRole="button" accessibilityLabel="Edit profiles" onPress={onEditProfiles} hitSlop={4}
      style={(state: PressState) => [s.iconButton, highlight(theme, state)]}>
      <Icon name="Settings" size={14} color={c.foregroundMuted} />
    </Pressable>
  ) : null;
  const createProfile = onEditProfiles ? (
    <Pressable accessibilityRole="button" onPress={onEditProfiles}
      style={(state: PressState) => [s.row, highlight(theme, state)]}>
      <Icon name="Plus" size={14} color={c.foregroundMuted} />
      <Text style={s.foldLabel}>Create a profile in settings</Text>
    </Pressable>
  ) : null;

  let body: ReactNode;
  if (providers.length === 0) {
    body = <Text style={s.empty}>{error ? `Could not load providers: ${error}` : "No providers are ready on this host."}</Text>;
  } else if (searching || !twoPanes) {
    body = (
      <ScrollView style={s.scroll} contentContainerStyle={s.listContent} keyboardShouldPersistTaps="handled">
        {profileRows.length > 0 ? (
          <View style={s.paneHeader}>
            <Text style={s.paneTitle}>Profiles</Text>
            {searching ? null : editProfiles}
          </View>
        ) : null}
        {profileRows.map(renderItem)}
        {otherRows.length > 0 || !searching ? <View style={s.paneHeader}><Text style={s.paneTitle}>{searching ? "Models" : open?.label}</Text></View> : null}
        {otherRows.map(renderItem)}
        {searching ? null : providerState}
        {!searching && profiles.length === 0 ? createProfile : null}
        {searching && items.length === 0 ? <Text style={s.empty}>No profiles or models match.</Text> : null}
      </ScrollView>
    );
  } else {
    const railRow = (key: string, label: string, icon: ReactNode, trailing: ReactNode, dim: boolean) => {
      const on = key === railKey;
      return (
        <Pressable
          key={key}
          accessibilityRole="tab"
          accessibilityLabel={label}
          accessibilityState={{ selected: on }}
          onPress={() => {
            openRail(key);
            setRailFocus(false);
            searchRef.current?.focus();
          }}
          style={(state: PressState) => [
            s.railRow,
            highlight(theme, { ...state, on }),
            // The arrow keys are on the rail: outline the entry they are at.
            on && inRail && { boxShadow: `inset 0 0 0 1px ${c.foregroundMuted}` },
            dim && { opacity: 0.6 },
          ]}
        >
          {icon}
          <Text style={[s.railLabel, on && { color: c.foreground, fontWeight: "500" }]} numberOfLines={1}>{label}</Text>
          {trailing}
        </Pressable>
      );
    };
    body = (
      <View style={s.panes}>
        <ScrollView style={s.rail} contentContainerStyle={s.railContent} keyboardShouldPersistTaps="handled">
          {hasProfiles ? railRow(PROFILES, "Profiles", <Icon name="Star" size={14} color={c.foreground} />, null, false) : null}
          {hasProfiles ? <View style={s.railDivider} /> : null}
          {ordered.map((p) =>
            railRow(
              p.id,
              p.label,
              <ProviderIcon provider={p.id} size={14} color={c.foreground} />,
              p.status === "loading" ? (
                <ActivityIndicator size="small" color={c.foregroundMuted} style={s.railSpinner} />
              ) : p.status === "error" ? (
                <Icon name="TriangleAlert" size={13} color={c.foregroundMuted} />
              ) : null,
              p.status === "error",
            ),
          )}
        </ScrollView>
        <View style={s.listPane}>
          <View style={s.paneHeader}>
            <Text style={s.paneTitle} numberOfLines={1}>{open?.label ?? "Profiles"}</Text>
            {open ? null : editProfiles}
          </View>
          <ScrollView style={s.scroll} contentContainerStyle={s.listContent} keyboardShouldPersistTaps="handled">
            {items.map(renderItem)}
            {!open && profiles.length === 0 ? createProfile : null}
            {providerState}
          </ScrollView>
        </View>
      </View>
    );
  }

  return (
    <View style={[s.root, style]}>
      <View style={s.header}>
        <Icon name="Search" size={14} color={c.foregroundMuted} />
        <TextInput
          ref={searchRef}
          value={query}
          onChangeText={(text) => {
            setQuery(text);
            setActiveKey(null);
            setRailFocus(false);
          }}
          onKeyPress={onKeyPress as never}
          placeholder={profiles.length > 0 ? "Search profiles and models..." : "Search models..."}
          placeholderTextColor={c.foregroundMuted}
          style={s.search}
          accessibilityLabel="Search profiles and models"
        />
      </View>
      {body}
    </View>
  );
}

// Rows are inset with rounded highlights, and every icon and label lines up: the search field, the
// pane titles and the rows all start 14px from their pane's edge.
const GUTTER = 6;
const ROW_PAD = 8;
const EDGE = GUTTER + ROW_PAD;

function styles(theme: Theme) {
  const c = theme.colors;
  const sm = theme.fontSize?.sm ?? 12;
  const base = theme.fontSize?.base ?? 14;
  const row = { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 32, marginHorizontal: GUTTER, paddingHorizontal: ROW_PAD, borderRadius: 7 };
  return {
    root: {
      width: 558,
      maxWidth: "100%",
      height: 372,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: c.border,
      backgroundColor: c.surface0,
      overflow: "hidden",
      shadowColor: "#000",
      shadowOpacity: 0.18,
      shadowRadius: 24,
      shadowOffset: { width: 0, height: 8 },
      elevation: 16,
    },
    header: { flexDirection: "row", alignItems: "center", gap: 10, height: 44, paddingHorizontal: EDGE, borderBottomWidth: 1, borderBottomColor: c.border },
    search: { flex: 1, minWidth: 0, color: c.foreground, fontSize: base, outlineStyle: "none", outlineWidth: 0 },
    panes: { flex: 1, minHeight: 0, flexDirection: "row" },
    rail: { width: 172, flexGrow: 0, flexShrink: 0, borderRightWidth: 1, borderRightColor: c.border, backgroundColor: c.surface1 },
    railContent: { paddingVertical: GUTTER, gap: 1 },
    railRow: row,
    railLabel: { flex: 1, minWidth: 0, color: c.foregroundMuted, fontSize: base },
    // The small spinner is 20px; bring it down to the size of the icons.
    railSpinner: { width: 14, height: 14, transform: [{ scale: 0.7 }] },
    railDivider: { height: 1, marginVertical: 5, marginHorizontal: EDGE, backgroundColor: c.border },
    listPane: { flex: 1, minWidth: 0, minHeight: 0 },
    listContent: { paddingBottom: GUTTER },
    paneHeader: { height: 38, flexDirection: "row", alignItems: "center", paddingLeft: EDGE, paddingRight: GUTTER },
    paneTitle: { flex: 1, minWidth: 0, fontSize: sm, fontWeight: "500", color: c.foregroundMuted },
    scroll: { flex: 1 },
    iconButton: { width: 26, height: 26, borderRadius: 6, alignItems: "center", justifyContent: "center" },
    row,
    rowLabel: { flexShrink: 1, minWidth: 0, color: c.foreground, fontSize: base },
    rowLabelSelected: { fontWeight: "500" },
    // The detail sits at the right edge and gives way first, so names stay readable.
    rowDetail: { flexGrow: 1, flexShrink: 100, flexBasis: "auto", minWidth: 0, textAlign: "right", color: c.foregroundMuted, fontSize: sm },
    check: { width: 14, flexShrink: 0, alignItems: "center" },
    tag: { flexShrink: 0, paddingHorizontal: 5, paddingVertical: 1, borderRadius: 4, backgroundColor: c.surface2 },
    tagText: { fontSize: sm - 1, color: c.foregroundMuted },
    foldLabel: { color: c.foregroundMuted, fontSize: base },
    empty: { paddingHorizontal: EDGE, paddingVertical: 12, color: c.foregroundMuted, fontSize: sm },
    loading: { padding: 16, alignItems: "center" },
  } as unknown as Record<string, never>;
}
