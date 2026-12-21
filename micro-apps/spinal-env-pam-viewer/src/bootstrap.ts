import { bootstrapApplication } from "../../../global-components/runtimeConfig";

// the .env values come from the portal server at runtime (see runtimeConfig.ts)
bootstrapApplication(() => import("./viewerMain"));
