import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { generateText, Output } from "ai";

import type { GoogleLanguageModelOptions } from "@ai-sdk/google";

import {
	RECEIPT_MAX_IMAGE_BYTES,
	RECEIPT_MODEL,
	RECEIPT_PROMPT,
	RECEIPT_THINKING_LEVEL,
} from "#/lib/const/ai";
import { TURNSTILE_ACTION } from "#/lib/const/turnstile";
import { receiptSchema } from "#/lib/schemas/receipt";
import { google } from "#/lib/server/ai";
import { verifyTurnstile } from "#/lib/server/turnstile";

/**
 * Reads the items and charges from a receipt photo with the AI model. The
 * request must carry a Turnstile token made for the `scan-receipt` action.
 */
export const scanReceipt = createServerFn({ method: "POST" })
	.validator((data) => {
		if (!(data instanceof FormData)) throw new Error("Expected form data.");
		const image = data.get("image");
		if (!(image instanceof File)) throw new Error("No image was sent.");
		if (!image.type.startsWith("image/")) throw new Error("The file is not an image.");
		if (image.size > RECEIPT_MAX_IMAGE_BYTES) throw new Error("The image is larger than 5 MB.");
		const token = data.get("token");
		if (typeof token !== "string" || !token) throw new Error("No verification token was sent.");
		return { image, token };
	})
	.handler(async ({ data }) => {
		const verified = await verifyTurnstile(
			data.token,
			TURNSTILE_ACTION.scanReceipt,
			getRequestHeader("CF-Connecting-IP"),
		);
		if (!verified) throw new Error("Browser verification failed.");

		const bytes = new Uint8Array(await data.image.arrayBuffer());

		const { output } = await generateText({
			model: google(RECEIPT_MODEL),
			output: Output.object({ schema: receiptSchema }),
			providerOptions: {
				google: {
					thinkingConfig: { thinkingLevel: RECEIPT_THINKING_LEVEL },
				} satisfies GoogleLanguageModelOptions,
			},
			messages: [
				{
					role: "user",
					content: [
						{ type: "text", text: RECEIPT_PROMPT },
						{ type: "file", mediaType: data.image.type, data: bytes },
					],
				},
			],
		});

		return output;
	});
