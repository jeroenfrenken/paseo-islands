import { defineSettings } from "@getpaseo/plugin";
import { z } from "zod";

export const SPACINGS = ["snug", "comfortable", "airy"] as const;
export type Spacing = (typeof SPACINGS)[number];

/** Layout preferences stay on the device: a laptop and a big monitor want different gaps. */
export const islandSettings = defineSettings({
  id: "islands",
  scope: "device",
  version: 1,
  schema: z.object({
    islands: z.boolean().default(true),
    spacing: z.enum(SPACINGS).default("comfortable"),
    /** The workspace title bar floats as its own island above the workspace. */
    floatingHeader: z.boolean().default(true),
    /** Paseo's Cmd+N, sidebar + and project "New workspace" rows open the dialog. */
    takeOver: z.boolean().default(true),
  }),
});
