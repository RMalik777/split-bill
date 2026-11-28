import { createGoogle } from "@ai-sdk/google";
import { env } from "cloudflare:workers";

export const google = createGoogle({
	apiKey: env.GOOGLE_GENERATIVE_AI_API_KEY,
});
