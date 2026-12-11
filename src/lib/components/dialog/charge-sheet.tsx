import { TrashIcon } from "lucide-react";
import { useState } from "react";

import {
	ChargeFields,
	parseChargeValue,
	toChargeDraft,
	validateChargeDraft,
} from "#/lib/components/dialog/charge-fields";
import { ConfirmDeleteDialog } from "#/lib/components/dialog/confirm-delete";
import { ResponsiveDialog } from "#/lib/components/responsive-dialog";
import { Button } from "#/lib/components/ui/button";
import { Separator } from "#/lib/components/ui/separator";
import { deleteCharge, updateCharge } from "#/lib/function/charge";
import { formatPercent, formatRupiah } from "#/lib/function/format";
import { getSubtotal, splitCharge } from "#/lib/function/split";

import type { ChargeDraft } from "#/lib/components/dialog/charge-fields";
import type { Charge } from "#/lib/types/charge";
import type { Item } from "#/lib/types/item";
import type { Person } from "#/lib/types/person";

interface ChargeSheetProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	/** The live charge. When it becomes `undefined` (deleted), the sheet closes. */
	charge: Charge | undefined;
	/** Items of the charge's bill. */
	items: Item[];
	/** People of the charge's bill, in display order. */
	people: Person[];
}

/** Edit a charge, see who pays it, and delete it. Valid changes are saved at once. */
export function ChargeSheet({
	open,
	onOpenChange,
	charge,
	items,
	people,
}: Readonly<ChargeSheetProps>) {
	const [deleteOpen, setDeleteOpen] = useState(false);
	// Keep the last charge so the content stays put while the sheet animates closed.
	const [shown, setShown] = useState(charge);
	if (charge && charge !== shown) setShown(charge);

	if (!shown) return null;

	const subtotal = getSubtotal(items);
	const { amount } = splitCharge(shown, items, []);

	return (
		<>
			<ResponsiveDialog
				open={open && charge !== undefined}
				onOpenChange={onOpenChange}
				title={shown.name || "Charge"}
				description={
					shown.kind === "percent"
						? `${formatPercent(shown.value)} of ${formatRupiah(subtotal)} = ${formatRupiah(amount)}`
						: formatRupiah(amount)
				}
				dialogClassName="sm:max-w-md"
				footer={
					<>
						<Button type="button" onClick={() => onOpenChange(false)}>
							Done
						</Button>
						{/* Below Done on phones; on the left, away from Done, in the desktop dialog. */}
						<Button
							type="button"
							variant="destructive"
							className="sm:order-first sm:mr-auto"
							onClick={() => setDeleteOpen(true)}
						>
							<TrashIcon data-icon="inline-start" />
							Delete charge
						</Button>
					</>
				}
			>
				<div className="flex flex-col gap-4">
					<EditFields charge={shown} />
					<Separator />
					<WhoPays charge={shown} items={items} people={people} />
				</div>
			</ResponsiveDialog>
			<ConfirmDeleteDialog
				open={deleteOpen}
				onOpenChange={setDeleteOpen}
				title={`Delete "${shown.name}"?`}
				description="This charge will be removed from the bill. This action cannot be undone."
				onConfirm={() => {
					onOpenChange(false);
					deleteCharge(shown.id);
				}}
			/>
		</>
	);
}

/** Saves each valid part of the draft, so an empty name does not block a new value. */
function EditFields({ charge }: Readonly<{ charge: Charge }>) {
	const [draft, setDraft] = useState(() => toChargeDraft(charge));
	const { errors } = validateChargeDraft(draft);

	const change = (next: ChargeDraft) => {
		setDraft(next);
		const check = validateChargeDraft(next);
		const patch: Parameters<typeof updateCharge>[1] = {
			split: next.split,
			discount: next.discount,
		};
		if (!check.errors.name) patch.name = next.name.trim();
		if (!check.errors.value) {
			patch.kind = next.kind;
			patch.value = parseChargeValue(next.kind, next.valueText);
		}
		updateCharge(charge.id, patch);
	};

	return <ChargeFields idPrefix="charge" draft={draft} errors={errors} onChange={change} />;
}

function WhoPays({
	charge,
	items,
	people,
}: Readonly<{ charge: Charge; items: Item[]; people: Person[] }>) {
	const { shares, unassigned } = splitCharge(
		charge,
		items,
		people.map((person) => person.id),
	);

	return (
		<div className="flex flex-col gap-2">
			<h3 className="text-sm font-medium">{charge.discount ? "Who gets it" : "Who pays"}</h3>
			<ul className="flex flex-col gap-1">
				{people
					.filter((person) => (shares.get(person.id) ?? 0) !== 0)
					.map((person) => (
						<li key={person.id} className="flex justify-between gap-4">
							<span className="truncate">{person.name}</span>
							<span className="font-medium tabular-nums">
								{formatRupiah(shares.get(person.id) ?? 0)}
							</span>
						</li>
					))}
				{unassigned !== 0 && (
					<li className="flex justify-between gap-4 text-muted-foreground">
						<span>
							Unassigned
							{charge.split === "proportional" && people.length > 0 && " (from unassigned items)"}
						</span>
						<span className="tabular-nums">{formatRupiah(unassigned)}</span>
					</li>
				)}
			</ul>
		</div>
	);
}
