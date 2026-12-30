import assert from "node:assert/strict";
import test from "node:test";
import { resolveProject, workspaceTarget } from "../client/workspace-target.ts";

const first = { kind: "project", hostId: "host", id: "one", key: "host:one" };
const second = { ...first, id: "two", key: "host:two" };
const projects = [first, second];

test("No project wins over a remembered project and a sidebar name", () => {
  assert.equal(resolveProject(projects, null, "Two", second, first.id), null);
  assert.equal(resolveProject(projects, undefined, null, null, null), null);
  assert.equal(resolveProject([], undefined, null, null, undefined), null);
});

test("a sidebar or picker selection overrides the remembered No project choice", () => {
  assert.equal(resolveProject(projects, second.id, null, null, null), second);
  assert.equal(resolveProject(projects, second.key, null, null, null), second);
  assert.equal(resolveProject(projects, undefined, "Two", second, null), second);
  assert.equal(resolveProject(projects, undefined, null, null, second.id), second);
  assert.equal(resolveProject(projects, undefined, null, null, undefined), first);
});

test("unavailable explicit targets cannot submit to a different project or managed directory", () => {
  assert.equal(resolveProject(projects, "missing", null, null, first.id), undefined);
  assert.equal(resolveProject([], undefined, "Two", null, null), undefined);
  assert.equal(workspaceTarget(undefined, undefined, false, null, ""), undefined);
  assert.equal(workspaceTarget(first, undefined, true, null, ""), undefined);
});

test("a managed workspace drops the previous checkout, branch and working directory", () => {
  assert.deepEqual(workspaceTarget(null, "/repo", true, "main", "topic"), {
    source: { kind: "managed_directory" }, cwd: "",
  });
});

test("local and worktree requests use the chosen project and only relevant branch options", () => {
  assert.deepEqual(workspaceTarget(second, "/repo", false, "main", "topic"), {
    source: { kind: "directory", path: "/repo", projectId: "two" }, cwd: "/repo",
  });
  assert.deepEqual(workspaceTarget(second, "/repo", true, "main", " topic "), {
    source: { kind: "worktree", projectId: "two", cwd: "/repo", baseBranch: "main", action: "branch-off", branchName: "topic" },
    cwd: "/repo",
  });
});
