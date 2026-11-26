import { createAI } from "agents/models/ai-sdk";
import { env } from "cloudflare:workers";

export const ai = createAI({ binding: env.AI });
