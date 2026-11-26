import { z } from "zod";

export const personFormSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, "Name is required.")
		.max(80, "Name must be at most 80 characters."),
});

export type PersonFormValues = z.infer<typeof personFormSchema>;
