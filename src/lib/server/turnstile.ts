import { env } from "cloudflare:workers";

import type { TurnstileAction } from "#/lib/const/turnstile";

import {
	TURNSTILE_MAX_TOKEN_LENGTH,
	TURNSTILE_SITEVERIFY_TIMEOUT_MS,
	TURNSTILE_SITEVERIFY_URL,
} from "#/lib/const/turnstile";

interface SiteverifyResult {
	success: boolean;
	action?: string;
	hostname?: string;
	"error-codes"?: Array<string>;
}

/** Cloudflare's public test secrets, such as `1x0000000000000000000000000000000AA`. */
const TEST_SECRET_PATTERN = /^[123]x0+AA$/;

/**
 * Checks a Turnstile token with Siteverify. Gives true only when the token is
 * valid, was made for `action`, and was made on a hostname in
 * `TURNSTILE_HOSTNAMES`. Any other result, including a network error, gives
 * false.
 *
 * In dev with a test secret, only the token is checked: Siteverify then gives
 * no action and always gives the hostname `example.com`.
 */
export async function verifyTurnstile(
	token: string,
	action: TurnstileAction,
	remoteIp: string | undefined,
): Promise<boolean> {
	const secret = env.TURNSTILE_SECRET_KEY;
	const hostnames = new Set(
		env.TURNSTILE_HOSTNAMES.split(",")
			.map((hostname) => hostname.trim())
			.filter(Boolean),
	);

	if (!secret || hostnames.size === 0) {
		console.error("Turnstile is not configured: set TURNSTILE_SECRET_KEY and TURNSTILE_HOSTNAMES.");
		return false;
	}
	if (!token || token.length > TURNSTILE_MAX_TOKEN_LENGTH) return false;

	let result: SiteverifyResult;
	try {
		const response = await fetch(TURNSTILE_SITEVERIFY_URL, {
			method: "POST",
			headers: { "Content-Type": "application/x-www-form-urlencoded" },
			signal: AbortSignal.timeout(TURNSTILE_SITEVERIFY_TIMEOUT_MS),
			body: new URLSearchParams({
				secret,
				response: token,
				...(remoteIp && { remoteip: remoteIp }),
			}),
		});
		if (!response.ok) throw new Error(`Siteverify returned ${response.status}.`);
		result = await response.json();
	} catch (error) {
		console.error("Turnstile Siteverify failed.", error);
		return false;
	}

	if (!result.success) return false;
	if (import.meta.env.DEV && TEST_SECRET_PATTERN.test(secret)) return true;
	return result.action === action && hostnames.has(result.hostname ?? "");
}
