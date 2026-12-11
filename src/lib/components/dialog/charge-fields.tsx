import { PercentIcon } from "lucide-react";

import {
	Field,
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLabel,
	FieldLegend,
	FieldSet,
} from "#/lib/components/ui/field";
import { Input } from "#/lib/components/ui/input";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupInput,
	InputGroupText,
} from "#/lib/components/ui/input-group";
import { ToggleGroup, ToggleGroupItem } from "#/lib/components/ui/toggle-group";
import {
	cleanPercentInput,
	formatRupiahInput,
	parsePercentInput,
	parseRupiahInput,
} from "#/lib/function/format";
import { chargeFormSchema } from "#/lib/schemas/charge";

import type { ChargeFormValues } from "#/lib/schemas/charge";
import type { Charge, ChargeKind, ChargeSplit } from "#/lib/types/charge";

/** The charge as the user types it. The value stays text so it can be empty or half typed. */
export type ChargeDraft = {
	name: string;
	kind: ChargeKind;
	valueText: string;
	split: ChargeSplit;
	discount: boolean;
};

export type ChargeErrors = Partial<Record<"name" | "value", string>>;

const CHARGE_PRESETS = ["Tax", "Service", "Tip"];
const DISCOUNT_PRESETS = ["Discount", "Promo", "Voucher"];

const SPLIT_HELP: Record<ChargeSplit, string> = {
	equal: "Everyone on the bill pays the same part.",
	proportional: "Each person pays in line with what they ordered.",
};

const DISCOUNT_SPLIT_HELP: Record<ChargeSplit, string> = {
	equal: "Everyone on the bill gets the same part.",
	proportional: "Each person gets a part in line with what they ordered.",
};

function formatValue(kind: ChargeKind, value: number): string {
	if (Number.isNaN(value)) return "";
	return kind === "fixed" ? formatRupiahInput(value) : cleanPercentInput(String(value));
}

/** The number in the value field: rupiah or percent, by `kind`. NaN when empty. */
export function parseChargeValue(kind: ChargeKind, text: string): number {
	return kind === "fixed" ? parseRupiahInput(text) : parsePercentInput(text);
}

export function toChargeDraft(charge?: Charge): ChargeDraft {
	const kind = charge?.kind ?? "percent";
	return {
		name: charge?.name ?? "",
		kind,
		valueText: charge ? formatValue(kind, charge.value) : "",
		split: charge?.split ?? "proportional",
		discount: charge?.discount ?? false,
	};
}

/** Checks the draft. `values` is set only when every field is valid. */
export function validateChargeDraft(draft: ChargeDraft): {
	values?: ChargeFormValues;
	errors: ChargeErrors;
} {
	const result = chargeFormSchema.safeParse({
		name: draft.name,
		kind: draft.kind,
		value: parseChargeValue(draft.kind, draft.valueText),
		split: draft.split,
		discount: draft.discount,
	});
	if (result.success) return { values: result.data, errors: {} };

	const errors: ChargeErrors = {};
	for (const issue of result.error.issues) {
		const key = issue.path[0];
		if ((key === "name" || key === "value") && !errors[key]) errors[key] = issue.message;
	}
	return { errors };
}

/**
 * Charge or discount, name, value and split of a charge. Controlled: the parent keeps the draft
 * and decides when to save it.
 */
export function ChargeFields({
	idPrefix,
	draft,
	errors,
	onChange,
	autoFocus,
}: Readonly<{
	idPrefix: string;
	draft: ChargeDraft;
	errors: ChargeErrors;
	onChange: (next: ChargeDraft) => void;
	autoFocus?: boolean;
}>) {
	const set = (patch: Partial<ChargeDraft>) => onChange({ ...draft, ...patch });
	const presets = draft.discount ? DISCOUNT_PRESETS : CHARGE_PRESETS;

	return (
		<FieldGroup className="gap-4">
			<ToggleGroup
				variant="outline"
				spacing={0}
				className="w-full"
				value={[draft.discount ? "discount" : "charge"]}
				aria-label="Adds to or lowers the bill"
				onValueChange={(next) => {
					if (next[0]) set({ discount: next[0] === "discount" });
				}}
			>
				<ToggleGroupItem value="charge" className="flex-1">
					Charge
				</ToggleGroupItem>
				<ToggleGroupItem value="discount" className="flex-1">
					Discount
				</ToggleGroupItem>
			</ToggleGroup>

			<Field data-invalid={!!errors.name}>
				<FieldLabel htmlFor={`${idPrefix}-name`}>Name</FieldLabel>
				<Input
					id={`${idPrefix}-name`}
					value={draft.name}
					autoComplete="off"
					autoFocus={autoFocus}
					onChange={(event) => set({ name: event.target.value })}
					aria-invalid={!!errors.name}
				/>
				<ToggleGroup
					variant="outline"
					size="sm"
					spacing={1}
					value={presets.includes(draft.name) ? [draft.name] : []}
					aria-label={draft.discount ? "Common discounts" : "Common charges"}
					onValueChange={(next) => {
						if (next[0]) set({ name: next[0] });
					}}
				>
					{presets.map((name) => (
						<ToggleGroupItem key={name} value={name}>
							{name}
						</ToggleGroupItem>
					))}
				</ToggleGroup>
				{errors.name && <FieldError>{errors.name}</FieldError>}
			</Field>

			<Field data-invalid={!!errors.value}>
				<FieldLabel htmlFor={`${idPrefix}-value`}>
					{draft.kind === "fixed" ? "Amount" : "Percent of items"}
				</FieldLabel>
				<div className="flex gap-2">
					<ToggleGroup
						variant="outline"
						spacing={0}
						value={[draft.kind]}
						aria-label="Charge type"
						onValueChange={(next) => {
							const kind = next[0] as ChargeKind | undefined;
							if (!kind || kind === draft.kind) return;
							// Keep the number the user typed; only its meaning changes.
							set({
								kind,
								valueText: formatValue(kind, parseChargeValue(draft.kind, draft.valueText)),
							});
						}}
					>
						<ToggleGroupItem value="percent" aria-label="Percent">
							<PercentIcon />
						</ToggleGroupItem>
						<ToggleGroupItem value="fixed" aria-label="Rupiah">
							Rp
						</ToggleGroupItem>
					</ToggleGroup>
					<InputGroup>
						{draft.kind === "fixed" && (
							<InputGroupAddon>
								<InputGroupText>Rp</InputGroupText>
							</InputGroupAddon>
						)}
						<InputGroupInput
							id={`${idPrefix}-value`}
							inputMode={draft.kind === "fixed" ? "numeric" : "decimal"}
							autoComplete="off"
							value={draft.valueText}
							onChange={(event) =>
								set({
									valueText:
										draft.kind === "fixed"
											? formatValue("fixed", parseRupiahInput(event.target.value))
											: cleanPercentInput(event.target.value),
								})
							}
							aria-invalid={!!errors.value}
						/>
						{draft.kind === "percent" && (
							<InputGroupAddon align="inline-end">
								<InputGroupText>%</InputGroupText>
							</InputGroupAddon>
						)}
					</InputGroup>
				</div>
				{errors.value && <FieldError>{errors.value}</FieldError>}
			</Field>

			<FieldSet className="gap-2">
				<FieldLegend variant="label" className="mb-0">
					Split
				</FieldLegend>
				<ToggleGroup
					variant="outline"
					spacing={0}
					className="w-full"
					value={[draft.split]}
					onValueChange={(next) => {
						const split = next[0] as ChargeSplit | undefined;
						if (split) set({ split });
					}}
				>
					<ToggleGroupItem value="proportional" className="flex-1">
						Proportionally
					</ToggleGroupItem>
					<ToggleGroupItem value="equal" className="flex-1">
						Equally
					</ToggleGroupItem>
				</ToggleGroup>
				<FieldDescription>
					{(draft.discount ? DISCOUNT_SPLIT_HELP : SPLIT_HELP)[draft.split]}
				</FieldDescription>
			</FieldSet>
		</FieldGroup>
	);
}
