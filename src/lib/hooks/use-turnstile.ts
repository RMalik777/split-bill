import { useEffect, useRef, useState } from "react";

import type { TurnstileAction } from "#/lib/const/turnstile";
import type { TurnstileApi } from "#/lib/types/turnstile";

import { TURNSTILE_SCRIPT_URL, TURNSTILE_TOKEN_MAX_AGE_MS } from "#/lib/const/turnstile";
import { env } from "#/env";

/** Turnstile could not load, or the browser did not pass its challenge. */
export class TurnstileError extends Error {
	constructor(readonly code?: string) {
		super("Couldn't verify your browser. Try again, or turn off extensions that block scripts.");
	}
}

interface Widget {
	api: TurnstileApi;
	id: string;
}

interface Token {
	value: string;
	issuedAt: number;
}

interface PendingToken {
	resolve: (token: Token) => void;
	reject: (error: Error) => void;
}

let scriptPromise: Promise<TurnstileApi> | null = null;

/** Loads the Turnstile script once and gives its global API. */
function loadTurnstile() {
	if (window.turnstile) return Promise.resolve(window.turnstile);

	scriptPromise ??= new Promise<TurnstileApi>((resolve, reject) => {
		const script = document.createElement("script");
		script.src = TURNSTILE_SCRIPT_URL;
		script.async = true;
		const fail = () => {
			// Lets a later call try to load the script again.
			scriptPromise = null;
			script.remove();
			reject(new TurnstileError());
		};
		script.onload = () => {
			if (window.turnstile) resolve(window.turnstile);
			else fail();
		};
		script.onerror = fail;
		document.head.appendChild(script);
	});

	return scriptPromise;
}

/**
 * Renders a Turnstile widget into `containerRef` that runs its challenge only
 * when a token is requested. A visitor sees the widget only when Turnstile
 * needs them to interact with it.
 *
 * `prepare` requests a token in the background, and `getToken` takes that token
 * or waits for a new one. Each token is given out once, because it is valid for
 * one request only.
 *
 * `verifying` is true from the call to `getToken` until it gives a token or
 * fails. `visible` is true from when the widget asks the visitor to interact
 * until the next challenge starts.
 */
export function useTurnstile(action: TurnstileAction) {
	const containerRef = useRef<HTMLDivElement>(null);
	const getWidgetRef = useRef<(() => Promise<Widget>) | null>(null);
	const pendingRef = useRef<PendingToken | null>(null);
	/** The requested token that no request has used yet. */
	const tokenRef = useRef<Promise<Token> | null>(null);
	const [verifying, setVerifying] = useState(false);
	const [visible, setVisible] = useState(false);

	function rejectPending(code?: string) {
		pendingRef.current?.reject(new TurnstileError(code));
		pendingRef.current = null;
	}

	useEffect(() => {
		let cancelled = false;
		let rendered: Widget | null = null;
		let widget: Promise<Widget> | null = null;

		const sitekey = env.VITE_TURNSTILE_SITE_KEY;
		if (!sitekey) console.error("Turnstile is not configured: set VITE_TURNSTILE_SITE_KEY.");

		async function renderWidget() {
			const api = await loadTurnstile();
			const container = containerRef.current;
			if (cancelled || !container || !sitekey) throw new TurnstileError();

			const id = api.render(container, {
				sitekey,
				action,
				execution: "execute",
				appearance: "interaction-only",
				size: "flexible",
				// `getToken` replaces an expired token, so an idle page runs no challenges.
				"refresh-expired": "manual",
				callback: (value) => {
					const token = { value, issuedAt: Date.now() };
					if (pendingRef.current) {
						pendingRef.current.resolve(token);
						pendingRef.current = null;
					} else {
						// Turnstile retried by itself after a failure, so keep the token it got.
						tokenRef.current = Promise.resolve(token);
					}
				},
				"error-callback": (code) => {
					rejectPending(code);
					// Tells Turnstile the error is handled, so it does not throw.
					return true;
				},
				"timeout-callback": () => rejectPending(),
				"before-interactive-callback": () => setVisible(true),
			});
			if (!id) throw new TurnstileError();

			rendered = { api, id };
			return rendered;
		}

		function getWidget() {
			widget ??= renderWidget().catch((error: unknown) => {
				// Lets the next request try to load the widget again.
				widget = null;
				throw error;
			});
			return widget;
		}

		getWidgetRef.current = getWidget;
		// A token request reports the failure; this only stops an unhandled rejection.
		getWidget().catch(() => {});

		return () => {
			cancelled = true;
			getWidgetRef.current = null;
			tokenRef.current = null;
			rejectPending();
			if (rendered) rendered.api.remove(rendered.id);
		};
	}, [action]);

	async function runChallenge() {
		if (!getWidgetRef.current) throw new TurnstileError();
		const widget = await getWidgetRef.current();

		rejectPending();
		return new Promise<Token>((resolve, reject) => {
			pendingRef.current = { resolve, reject };
			// Clears the previous result, because a widget runs only one challenge per reset.
			setVisible(false);
			widget.api.reset(widget.id);
			widget.api.execute(widget.id);
		});
	}

	/** Gives the unused token, or requests one if there is none. */
	function requestToken() {
		if (tokenRef.current) return tokenRef.current;

		const request = runChallenge();
		tokenRef.current = request;
		request.catch(() => {
			// Lets the next request run a new challenge.
			if (tokenRef.current === request) tokenRef.current = null;
		});
		return request;
	}

	async function takeToken(): Promise<string> {
		const request = requestToken();
		const token = await request;

		// Another call took this token while this one waited for it.
		if (tokenRef.current !== request) return takeToken();
		tokenRef.current = null;

		if (Date.now() - token.issuedAt > TURNSTILE_TOKEN_MAX_AGE_MS) return takeToken();
		return token.value;
	}

	/** Requests a token in the background. A failure is silent: `getToken` tries again. */
	function prepare() {
		requestToken().catch(() => {});
	}

	/** Gives a token for one request, and runs the challenge if no token is ready. */
	function getToken() {
		setVerifying(true);
		return takeToken().finally(() => setVerifying(false));
	}

	return { containerRef, verifying, visible, prepare, getToken };
}
