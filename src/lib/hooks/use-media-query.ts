import { useSyncExternalStore } from "react";

/** Whether the CSS media query matches. Always `false` during server render. */
export function useMediaQuery(query: string): boolean {
	return useSyncExternalStore(
		(onChange) => {
			const list = window.matchMedia(query);
			list.addEventListener("change", onChange);
			return () => list.removeEventListener("change", onChange);
		},
		() => window.matchMedia(query).matches,
		() => false,
	);
}

/** Matches Tailwind's `sm` breakpoint. */
export function useIsDesktop(): boolean {
	return useMediaQuery("(min-width: 40rem)");
}
