import { z } from "zod";

export const itemFormSchema = z.object({
	name: z.string().trim().min(1, "Name is required."),
	amount: z
		.number({ error: "Amount is required." })
		.int("Amount must be a whole number.")
		.min(1, "Amount must be at least 1."),
	price: z.number({ error: "Price is required." }).min(0, "Price cannot be negative."),
});

export type ItemFormValues = z.infer<typeof itemFormSchema>;
