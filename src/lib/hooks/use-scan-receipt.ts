import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";

import { createBillFromReceipt } from "#/lib/function/bill";
import { shrinkImage } from "#/lib/function/image";
import { scanReceipt } from "#/lib/server/ai/scan-receipt";

/** The AI read the receipt but found no items or charges on it. */
export class EmptyReceiptError extends Error {
	constructor() {
		super("No items were found on the receipt. Try a clearer photo.");
	}
}

/**
 * Reads a receipt photo with the AI, creates a bill with its items and
 * charges, and opens that bill.
 */
export function useScanReceipt() {
	const navigate = useNavigate();
	const scan = useServerFn(scanReceipt);

	return useMutation({
		mutationFn: async (file: File) => {
			const form = new FormData();
			form.append("image", await shrinkImage(file));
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
	});
}
