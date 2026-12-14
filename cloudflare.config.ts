import { bindings, defineConfig } from "cf/config";

export default defineConfig({
	worker: {
		name: "split-bill",
		compatibilityDate: "2026-12-14",
		compatibilityFlags: ["nodejs_compat"],
		entrypoint: "@tanstack/react-start/server-entry",
		env: {
			GOOGLE_GENERATIVE_AI_API_KEY: bindings.secret(),
			TURNSTILE_SECRET_KEY: bindings.secret(),
			TURNSTILE_HOSTNAMES: bindings.secret(),
		},
	},
});
