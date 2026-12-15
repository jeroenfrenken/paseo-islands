import type { PluginServerContext } from "@getpaseo/plugin/server";
import { saveAttachment } from "./server/attachments";
import { listBranches } from "./server/git";
import { saveAttachmentRpc } from "./shared/attachments";
import { branchesRpc } from "./shared/git";

export default function contribute(server: PluginServerContext) {
  server.handle(branchesRpc, listBranches);
  server.handle(saveAttachmentRpc, saveAttachment);
  return () => {};
}
