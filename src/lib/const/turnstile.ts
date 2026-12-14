/** The Turnstile script, loaded for explicit rendering. */
export const TURNSTILE_SCRIPT_URL =
	"https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

/** The Siteverify endpoint that checks a Turnstile token on the server. */
export const TURNSTILE_SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

/**
 * The Turnstile action of each protected request. The server rejects a token
 * whose action is not the one the request expects.
 */
export const TURNSTILE_ACTION = {
	scanReceipt: "scan-receipt",
} as const;

export type TurnstileAction = (typeof TURNSTILE_ACTION)[keyof typeof TURNSTILE_ACTION];

/** The longest token, in characters, that the server sends to Siteverify. */
export const TURNSTILE_MAX_TOKEN_LENGTH = 2048;

/**
 * How old, in milliseconds, a token can be when the browser sends it. Turnstile
 * tokens expire after 5 minutes, so this leaves time for the request itself.
 */
export const TURNSTILE_TOKEN_MAX_AGE_MS = 4 * 60_000;

/** How long, in milliseconds, the server waits for Siteverify. */
export const TURNSTILE_SITEVERIFY_TIMEOUT_MS = 10_000;

export const TURNSTILE_PRIVACY_URL = "https://www.cloudflare.com/privacypolicy/";
export const TURNSTILE_TERMS_URL = "https://www.cloudflare.com/website-terms/";
