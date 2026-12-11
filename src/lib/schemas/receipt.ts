import { z } from "zod";

export const receiptSchema = z.object({
	place: z
		.string()
		.nullable()
		.describe("Store or restaurant name printed on the receipt, null if none is printed"),
	items: z.array(
		z.object({
			name: z.string().describe("Item name as printed, cleaned up for reading"),
			amount: z.number().int().min(1).describe("Quantity bought"),
			price: z
				.number()
				.min(0)
				.describe(
					"Price of ONE unit in rupiah without its add-ons, not the line total. Whole rupiah, no separators.",
				),
			addOns: z
				.array(
					z.object({
						name: z.string().describe("Add-on name as printed, e.g. Extra Shot, Large"),
						price: z
							.number()
							.min(0)
							.describe("Price of the add-on for ONE unit of the item. Whole rupiah."),
						amount: z.number().int().min(1).describe("How many units of the item have this add-on"),
					}),
				)
				.describe("Paid extras printed under the item. Empty when there are none."),
		}),
	),
	charges: z.array(
		z.object({
			name: z.string().describe("Charge name as printed, e.g. Tax, PB1, Service, Disc Member"),
			kind: z
				.enum(["fixed", "percent"])
				.describe("fixed when the receipt prints the rupiah amount, percent only when it does not"),
			value: z
				.number()
				.min(0)
				.describe("Rupiah when fixed, percent (10 = 10%) when percent. Always positive."),
			discount: z.boolean().describe("true when the line lowers the bill total"),
		}),
	),
});

export type ScannedReceipt = z.infer<typeof receiptSchema>;
