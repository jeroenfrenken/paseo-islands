/**
 * What the model picker shows and what a profile sets, without any UI. Follows the rules of Paseo's
 * own desktop picker so both offer the same profiles, models and folds.
 */

export interface PickerModel {
  id: string;
  label: string;
  description: string | null;
  legacy: boolean;
}
export interface PickerProvider {
  id: string;
  label: string;
  status: "ready" | "loading" | "error";
  error: string | null;
  models: PickerModel[];
  /** Models picked under Settings > Providers; the others fold away. Empty when none were picked. */
  shownModels: string[];
}
/** A profile as Paseo stores it in the host's config. Every setting may be missing or blank. */
export interface StoredProfile {
  id: string;
  name: string;
  icon?: string;
  color?: string;
  provider: string;
  model?: string;
  modeId?: string;
  thinkingOptionId?: string;
  options?: Record<string, unknown>;
  featureValues?: Record<string, unknown>;
  systemPrompt?: string;
}
export interface PickerProfile {
  id: string;
  name: string;
  icon: string | null;
  color: string | null;
  provider: string;
  /** "Claude · Opus 5 · Plan · High" */
  summary: string;
  /** The summary for a row that already shows the provider's icon and the name: "Plan · High" */
  detail: string;
  /** Null leaves the dialog's own default in place. */
  model: string | null;
  mode: string | null;
  thinking: string | null;
  options: Record<string, unknown> | null;
  systemPrompt: string | null;
}
interface ProfileProvider {
  id: string;
  label: string;
  models: { id: string; label: string; aliases: string[]; thinking: { id: string; label: string }[] }[];
  modes: { id: string; label: string }[];
}

const filled = (value: string | undefined) => value?.trim() || null;

const joinParts = (parts: (string | false | null)[]) =>
  parts
    .filter((part): part is string => !!part)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(" · ");

/** The profiles this host can run, with ids resolved to labels. A repeated id keeps the first. */
export function usableProfiles(stored: readonly StoredProfile[], providers: readonly ProfileProvider[]): PickerProfile[] {
  const seen = new Set<string>();
  const out: PickerProfile[] = [];
  for (const p of stored) {
    const provider = providers.find((x) => x.id === p.provider);
    if (!provider || seen.has(p.id)) continue;
    seen.add(p.id);
    const modelId = filled(p.model);
    const model = provider.models.find((m) => m.id === modelId) ?? provider.models.find((m) => modelId !== null && m.aliases.includes(modelId));
    const mode = filled(p.modeId);
    const thinking = filled(p.thinkingOptionId);
    const options = p.options ?? p.featureValues ?? {};
    const optionCount = Object.keys(options).length;
    const systemPrompt = filled(p.systemPrompt);
    const modelLabel = modelId && (model?.label ?? modelId);
    const plain = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, "");
    const settings = [
      mode && (provider.modes.find((m) => m.id === mode)?.label ?? mode),
      thinking && (model?.thinking.find((t) => t.id === thinking)?.label ?? thinking),
      optionCount > 0 && `${optionCount} ${optionCount === 1 ? "option" : "options"}`,
      systemPrompt && "System prompt",
    ];
    out.push({
      id: p.id,
      name: p.name,
      icon: p.icon ?? null,
      color: p.color ?? null,
      provider: p.provider,
      summary: joinParts([provider.label, modelLabel, ...settings]),
      detail: joinParts([modelLabel && !plain(p.name).includes(plain(modelLabel)) && modelLabel, ...settings]),
      model: model?.id ?? modelId,
      mode,
      thinking,
      options: optionCount > 0 ? options : null,
      systemPrompt,
    });
  }
  return out;
}

/** The description without the name it often starts with: "Opus 5 · Latest release" → "Latest release". */
export function modelDetail({ label, description }: PickerModel): string | null {
  if (!description) return null;
  if (!description.toLowerCase().startsWith(label.toLowerCase())) return description;
  const rest = description.slice(label.length);
  // "Opus 5.1" does not start with the name "Opus 5".
  if (rest && !/^\s*[·:–—-]\s/.test(rest)) return description;
  return rest.replace(/^\s*[·:–—-]\s+/, "") || null;
}

export interface ModelSplit {
  shown: PickerModel[];
  folded: PickerModel[];
  foldLabel: string;
}
/** Models picked in Settings come first and in that order; without a pick, older releases fold. */
export function splitModels(provider: PickerProvider): ModelSplit {
  const picked = provider.shownModels.flatMap((id) => provider.models.find((m) => m.id === id) ?? []);
  if (picked.length > 0) {
    return { shown: picked, folded: provider.models.filter((m) => !picked.includes(m)), foldLabel: "All models" };
  }
  const current = provider.models.filter((m) => !m.legacy);
  if (current.length === 0) return { shown: provider.models, folded: [], foldLabel: "" };
  return { shown: current, folded: provider.models.filter((m) => m.legacy), foldLabel: "Older models" };
}

export type PickerItem =
  | { kind: "profile"; key: string; profile: PickerProfile }
  | { kind: "model"; key: string; provider: PickerProvider; model: PickerModel; tag: string | null }
  | { kind: "fold"; key: string; provider: PickerProvider; label: string; count: number; open: boolean };

export const modelKey = (provider: string, model: string) => `model:${provider}/${model}`;
export const profileItems = (profiles: readonly PickerProfile[]): PickerItem[] =>
  profiles.map((profile) => ({ kind: "profile", key: `profile:${profile.id}`, profile }));

/** `open` is the user's choice; without one the fold opens when it hides the selected model. */
export function providerItems(provider: PickerProvider, selectedModel: string | null, open: boolean | undefined): PickerItem[] {
  const { shown, folded, foldLabel } = splitModels(provider);
  const row = (model: PickerModel): PickerItem => ({ kind: "model", key: modelKey(provider.id, model.id), provider, model, tag: null });
  const items = shown.map(row);
  if (folded.length === 0) return items;
  const isOpen = open ?? folded.some((m) => m.id === selectedModel);
  items.push({ kind: "fold", key: `fold:${provider.id}`, provider, label: foldLabel, count: folded.length, open: isOpen });
  return isOpen ? [...items, ...folded.map(row)] : items;
}

/** Every word must match. A name match beats a match elsewhere, then shown models beat folded ones. */
export function searchItems(query: string, profiles: readonly PickerProfile[], providers: readonly PickerProvider[]): PickerItem[] {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const rank = (name: string, rest: string): number | null => {
    const label = name.toLowerCase();
    const all = `${label} ${rest.toLowerCase()}`;
    if (!words.every((w) => all.includes(w))) return null;
    if (label.startsWith(words.join(" "))) return 0;
    return words.every((w) => label.includes(w)) ? 1 : 2;
  };
  const ranked = (list: { item: PickerItem; score: number | null }[]) =>
    list
      .filter((x): x is { item: PickerItem; score: number } => x.score !== null)
      .sort((a, b) => a.score - b.score)
      .map((x) => x.item);
  const models = providers
    .filter((p) => p.status === "ready")
    .flatMap((provider) => {
      const { shown, folded } = splitModels(provider);
      return [...shown, ...folded].map((model) => {
        const isFolded = folded.includes(model);
        const item: PickerItem = { kind: "model", key: modelKey(provider.id, model.id), provider, model, tag: isFolded && model.legacy ? "Older" : null };
        const score = rank(model.label, `${model.id} ${provider.label} ${model.description ?? ""}`);
        return { item, score: score === null ? null : score * 2 + (isFolded ? 1 : 0) };
      });
    });
  return [
    ...ranked(profileItems(profiles).map((item) => ({ item, score: item.kind === "profile" ? rank(item.profile.name, item.profile.summary) : null }))),
    ...ranked(models),
  ];
}

/** Providers that failed go last. */
export const orderProviders = (providers: readonly PickerProvider[]) => [
  ...providers.filter((p) => p.status !== "error"),
  ...providers.filter((p) => p.status === "error"),
];
