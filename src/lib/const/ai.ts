import type { GoogleLanguageModelOptions, GoogleProvider } from "@ai-sdk/google";

type GoogleModelId = Parameters<GoogleProvider["languageModel"]>[0];
type GoogleThinkingLevel = NonNullable<
	NonNullable<GoogleLanguageModelOptions["thinkingConfig"]>["thinkingLevel"]
>;

export const RECEIPT_MODEL: GoogleModelId = "gemini-3.5-flash-lite";
export const RECEIPT_THINKING_LEVEL: GoogleThinkingLevel = "low";

/** The largest receipt image, in bytes, that the server accepts. */
export const RECEIPT_MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/** The instructions sent to the model with each receipt photo. */
export const RECEIPT_PROMPT = `Read this receipt and extract:
- place: the store or restaurant name printed on the receipt itself, usually at the top. Prefer the brand name over the address or the company's legal name.
- items: every purchased item with its quantity and the price of one unit.
- addOns: the paid extras of each item, such as a size upgrade, extra shot or topping. They are usually indented lines under the item with their own price.
- charges: every line that changes the bill total but is not an item:
  - costs added to the bill, such as tax, PB1, service charge or tip, with discount false.
  - discounts, promos and vouchers on the whole bill, with discount true and a positive value.
  - rounding: discount true when it lowers the total, false when it raises it.

Rules:
- Set place to null when no store name is printed on the receipt. Do not guess it from logos, icons, app styling or anything outside the receipt, such as a phone status bar.
- Skip subtotal, total, grand total, payment, change and cash lines.
- An item's price is its base price only. Do not add the add-on prices to it.
- Skip free options (Free, Rp0 or no price), such as size, ice or sugar choices, and skip notes.
- Add-on lines are not items. Do not also list them in items.
- If an item has its own discount, lower that item's unit price by the discount.
- If the receipt shows no items, return empty arrays.`;

/** The longest side, in pixels, of a receipt image after it is shrunk. */
export const IMAGE_MAX_SIDE = 1600;

/** JPEG quality, from 0 to 1, of a re-encoded receipt image. */
export const IMAGE_JPEG_QUALITY = 0.85;

/** Types the model reads directly, so a small image of these types is sent as is. */
export const IMAGE_PASSTHROUGH_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

/** Images at or below this size, in bytes, are not re-encoded. */
export const IMAGE_PASSTHROUGH_MAX_BYTES = 1024 * 1024;
