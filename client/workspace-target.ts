import type { ProjectRef } from "@getpaseo/plugin/client";

/** undefined uses the host's default, null explicitly means "No project". */
export type ProjectChoice = string | null | undefined;

export function resolveProject(
  projects: readonly ProjectRef[],
  selection: ProjectChoice,
  projectName: string | null,
  named: ProjectRef | null,
  fallback: ProjectChoice,
): ProjectRef | null | undefined {
  const find = (id: string) => projects.find((p) => p.id === id) ?? projects.find((p) => p.key === id);
  // Never send to a different project while an explicit sidebar or picker target is unavailable.
  if (selection !== undefined) return selection === null ? null : find(selection);
  if (projectName) return named ?? undefined;
  if (fallback === null) return null;
  return (fallback && find(fallback)) || projects[0] || null;
}

export function workspaceTarget(
  ref: ProjectRef | null | undefined,
  rootPath: string | undefined,
  worktree: boolean,
  baseBranch: string | null,
  newBranch: string,
) {
  // For a managed directory the host supplies the first agent's working directory.
  if (ref === null) return { source: { kind: "managed_directory" as const }, cwd: "" };
  if (!ref || !rootPath) return undefined;
  if (!worktree) {
    return { source: { kind: "directory" as const, path: rootPath, projectId: ref.id }, cwd: rootPath };
  }
  const branchName = newBranch.trim();
  return {
    source: {
      kind: "worktree" as const,
      cwd: rootPath,
      projectId: ref.id,
      ...(baseBranch ? { baseBranch } : {}),
      ...(branchName ? { action: "branch-off" as const, branchName } : {}),
    },
    cwd: rootPath,
  };
}
