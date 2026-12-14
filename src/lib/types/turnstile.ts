/** The options of `turnstile.render()` that this app uses. */
export interface TurnstileRenderOptions {
	sitekey: string;
	action?: string;
	execution?: "render" | "execute";
	appearance?: "always" | "execute" | "interaction-only";
	theme?: "auto" | "light" | "dark";
	size?: "normal" | "flexible" | "compact";
	"refresh-expired"?: "auto" | "manual" | "never";
	callback?: (token: string) => void;
	"error-callback"?: (errorCode: string) => boolean | void;
	"expired-callback"?: () => void;
	"timeout-callback"?: () => void;
	"before-interactive-callback"?: () => void;
}

/** The part of the global `turnstile` API that this app uses. */
export interface TurnstileApi {
	render: (container: HTMLElement, options: TurnstileRenderOptions) => string | undefined;
	execute: (widgetId: string) => void;
	reset: (widgetId: string) => void;
	remove: (widgetId: string) => void;
}

declare global {
	interface Window {
		turnstile?: TurnstileApi;
	}
}
