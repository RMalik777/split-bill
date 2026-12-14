import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";

import { createBillFromReceipt } from "#/lib/function/bill";
import { shrinkImage } from "#/lib/function/image";
import { TurnstileError } from "#/lib/hooks/use-turnstile";
import { scanReceipt } from "#/lib/server/ai/scan-receipt";

import type { useTurnstile } from "#/lib/hooks/use-turnstile";

/** The AI read the receipt but found no items or charges on it. */
export class EmptyReceiptError extends Error {
	constructor() {
		super("No items were found on the receipt. Try a clearer photo.");
	}
}

/**
 * Reads a receipt photo with the AI, creates a bill with its items and
 * charges, and opens that bill. Each scan uses a new token from `turnstile`.
 */
export function useScanReceipt(turnstile: ReturnType<typeof useTurnstile>) {
	const navigate = useNavigate();
	const scan = useServerFn(scanReceipt);

	return useMutation({
		mutationFn: async (file: File) => {
			const form = new FormData();
			const [image, token] = await Promise.all([shrinkImage(file), turnstile.getToken()]);
			form.append("image", image);
			form.append("token", token);
			const result = await scan({ data: form });
			if (!result.items.length && !result.charges.length) {
				throw new EmptyReceiptError();
			}
			return result;
		},
		onSuccess: async (result) => {
			const billId = await createBillFromReceipt(result);
			void navigate({ to: "/bill/$billId", params: { billId } });
		},
		onError: (error) => {
			// The failed scan used its token, so get one ready for the next try.
			if (!(error instanceof TurnstileError)) turnstile.prepare();
		},
	});
}
