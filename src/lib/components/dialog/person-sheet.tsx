import { ReceiptIcon, TrashIcon } from "lucide-react";
import { useState } from "react";

import { ConfirmDeleteDialog } from "#/lib/components/dialog/confirm-delete";
import { ResponsiveDialog } from "#/lib/components/responsive-dialog";
import { Button } from "#/lib/components/ui/button";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/lib/components/ui/empty";
import { Field, FieldError, FieldGroup, FieldLabel } from "#/lib/components/ui/field";
import { Input } from "#/lib/components/ui/input";
import { Separator } from "#/lib/components/ui/separator";
import { formatPercent, formatRupiah } from "#/lib/function/format";
import { deletePeople, renamePerson } from "#/lib/function/person";
import { getPersonChargeLines, getPersonItemLines } from "#/lib/function/split";

import type { PersonChargeLine, PersonItemLine } from "#/lib/function/split";
import type { Charge } from "#/lib/types/charge";
import type { Item } from "#/lib/types/item";
import type { Person } from "#/lib/types/person";

interface PersonSheetProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	/** The live person. When it becomes `undefined` (deleted), the sheet closes. */
	person: Person | undefined;
	/** People of the person's bill, for charges split between everyone. */
	people: Person[];
	/** Items of the person's bill. */
	items: Item[];
	/** Charges of the person's bill. */
	charges: Charge[];
}

/**
 * Everything about one person: rename them, see what they pay for, and delete
 * them. The name is saved as you type, so there is no save button.
 */
export function PersonSheet({
	open,
	onOpenChange,
	person,
	people,
	items,
	charges,
}: Readonly<PersonSheetProps>) {
	const [deleteOpen, setDeleteOpen] = useState(false);
	// Keep the last person so the content stays put while the sheet animates closed.
	const [shown, setShown] = useState(person);
	if (person && person !== shown) setShown(person);

	if (!shown) return null;

	const lines = getPersonItemLines(items, shown.id);
	const chargeLines = getPersonChargeLines(
		charges,
		items,
		people.map((other) => other.id),
		shown.id,
	);
	const total = [...lines, ...chargeLines].reduce((sum, line) => sum + line.amount, 0);

	return (
		<>
			<ResponsiveDialog
				open={open && person !== undefined}
				onOpenChange={onOpenChange}
				title={shown.name || "Person"}
				description={`${lines.length} ${lines.length === 1 ? "item" : "items"} · ${formatRupiah(total)}`}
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
							Delete person
						</Button>
					</>
				}
			>
				<div className="flex flex-col gap-4">
					<NameField person={shown} />
					<Separator />
					<ItemLines lines={lines} chargeLines={chargeLines} total={total} />
				</div>
			</ResponsiveDialog>
			<ConfirmDeleteDialog
				open={deleteOpen}
				onOpenChange={setDeleteOpen}
				title={`Delete "${shown.name}"?`}
				description="This person will be removed from the bill and its items. This action cannot be undone."
				onConfirm={() => {
					onOpenChange(false);
					deletePeople([shown.id]);
				}}
			/>
		</>
	);
}

/** Keeps its own text, so the user can clear the name while typing. Only a non-empty name is saved. */
function NameField({ person }: Readonly<{ person: Person }>) {
	const [name, setName] = useState(person.name);
	const error = name.trim() ? undefined : "Name is required.";

	return (
		<FieldGroup>
			<Field data-invalid={!!error}>
				<FieldLabel htmlFor="person-name">Name</FieldLabel>
				<Input
					id="person-name"
					value={name}
					autoComplete="off"
					onChange={(event) => {
						setName(event.target.value);
						renamePerson(person.id, event.target.value);
					}}
					aria-invalid={!!error}
				/>
				{error && <FieldError>{error}</FieldError>}
			</Field>
		</FieldGroup>
	);
}

function ItemLines({
	lines,
	chargeLines,
	total,
}: Readonly<{ lines: PersonItemLine[]; chargeLines: PersonChargeLine[]; total: number }>) {
	if (!lines.length && !chargeLines.length) {
		return (
			<Empty className="p-4">
				<EmptyHeader>
					<EmptyMedia variant="icon">
						<ReceiptIcon />
					</EmptyMedia>
					<EmptyTitle>Nothing assigned</EmptyTitle>
					<EmptyDescription>Open an item and choose who pays to add it here.</EmptyDescription>
				</EmptyHeader>
			</Empty>
		);
	}

	return (
		<div className="flex flex-col gap-3">
			<h3 className="font-medium">Pays for</h3>
			<ul className="flex flex-col gap-2">
				{lines.map((line) => (
					<li key={line.item.id} className="flex items-start justify-between gap-4">
						{/* The count gets its own column so the name and the notes below it share a left edge. */}
						<div className="flex min-w-0 gap-1">
							{/* How many units of the item this person is on, shared or not. */}
							<span className="shrink-0 tabular-nums">{line.units.length} ×</span>
							<div className="flex min-w-0 flex-col">
								<span className="truncate">{line.item.name}</span>
								<SharingNotes line={line} />
							</div>
						</div>
						<span className="font-medium tabular-nums">{formatRupiah(line.amount)}</span>
					</li>
				))}
			</ul>
			{chargeLines.length > 0 && (
				<ul className="flex flex-col gap-2">
					{chargeLines.map(({ charge, amount }) => (
						<li key={charge.id} className="flex items-start justify-between gap-4">
							<div className="flex min-w-0 flex-col">
								<span className="truncate">
									{charge.name}
									{charge.kind === "percent" && ` (${formatPercent(charge.value)})`}
								</span>
								<span className="text-xs text-muted-foreground">
									{charge.split === "equal" ? "Split equally" : "Split proportionally"}
								</span>
							</div>
							<span className="font-medium tabular-nums">{formatRupiah(amount)}</span>
						</li>
					))}
				</ul>
			)}
			<Separator />
			<div className="flex justify-between gap-4 font-medium">
				<span>Total</span>
				<span className="tabular-nums">{formatRupiah(total)}</span>
			</div>
		</div>
	);
}

function describeUnit(unit: PersonItemLine["units"][number]): string | undefined {
	const parts: string[] = [];
	if (unit.addOns.length) {
		parts.push(unit.addOns.map((addOn) => `+ ${addOn.name || "Add-on"}`).join(", "));
	}
	if (unit.sharedBy > 1) parts.push(`shared by ${unit.sharedBy}`);
	return parts.length ? parts.join(", ") : undefined;
}

function SharingNotes({ line: { item, units } }: Readonly<{ line: PersonItemLine }>) {
	const notes = units.flatMap((unit) => {
		const note = describeUnit(unit);
		return note ? [{ index: unit.index, note }] : [];
	});
	if (!notes.length) return null;

	if (item.amount === 1) {
		const note = notes[0]?.note ?? "";
		return (
			<span className="text-xs text-muted-foreground">
				{note.charAt(0).toUpperCase() + note.slice(1)}
			</span>
		);
	}

	return (
		<ul className="list-inside list-disc text-xs text-muted-foreground">
			{notes.map(({ index, note }) => (
				<li key={index}>
					Unit {index + 1} {note}
				</li>
			))}
		</ul>
	);
}
