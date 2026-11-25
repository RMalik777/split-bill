import { z } from "zod";

export const billNameSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, "Name is required.")
		.max(80, "Name must be at most 80 characters."),
});

export type BillNameValues = z.infer<typeof billNameSchema>;
