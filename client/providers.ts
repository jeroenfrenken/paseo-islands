import type { usePaseo } from "@getpaseo/plugin/client";

type Snapshot = Awaited<ReturnType<ReturnType<typeof usePaseo>["providers"]["snapshot"]>>;
type SnapshotEntry = Snapshot["entries"][number];

/**
 * The provider entries of a snapshot. Paseo's app keeps snapshots in their compact wire form for its
 * own cache, and plugins share that connection: `entries` is then empty and the providers are in
 * `compactSnapshot`, where models refer to a shared list of thinking options. Other clients get
 * plain `entries`.
 */
export function snapshotEntries(snapshot: Snapshot): SnapshotEntry[] {
  const compact = snapshot.compactSnapshot;
  if (!compact) return snapshot.entries;
  return compact.entries.map(({ models, ...entry }) => {
    if (!models) return entry;
    return {
      ...entry,
      models: models.map(({ thinkingSet, ...model }) => {
        const set = thinkingSet === undefined ? undefined : compact.thinkingSets[thinkingSet];
        return {
          ...model,
          provider: entry.provider,
          ...(set ? { thinkingOptions: set.options, defaultThinkingOptionId: set.defaultOptionId ?? model.defaultThinkingOptionId } : {}),
        };
      }),
    };
  });
}
