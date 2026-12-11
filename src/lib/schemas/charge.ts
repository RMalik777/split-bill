import { z } from "zod";

export const chargeFormSchema = z
	.object({
		name: z
			.string()
			.trim()
			.min(1, "Name is required.")
			.max(80, "Name must be at most 80 characters."),
		kind: z.enum(["fixed", "percent"]),
		value: z.number({ error: "Value is required." }).min(0, "Value cannot be negative."),
		split: z.enum(["equal", "proportional"]),
		discount: z.boolean(),
	})
	.refine((charge) => charge.kind === "fixed" || charge.value <= 100, {
		path: ["value"],
		message: "Percent must be at most 100.",
	});

export type ChargeFormValues = z.infer<typeof chargeFormSchema>;
