import {
	CheckIcon,
	ChevronRightIcon,
	MinusIcon,
	PlusIcon,
	TrashIcon,
	UsersIcon,
	XIcon,
} from "lucide-react";
import { useState } from "react";

import { AddOns } from "#/lib/components/dialog/add-ons";
import { ConfirmDeleteDialog } from "#/lib/components/dialog/confirm-delete";
import { ResponsiveDialog } from "#/lib/components/responsive-dialog";
import { Badge } from "#/lib/components/ui/badge";
import { Button } from "#/lib/components/ui/button";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "#/lib/components/ui/collapsible";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/lib/components/ui/empty";
import {
	Field,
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
	InputGroupButton,
	InputGroupInput,
	InputGroupText,
} from "#/lib/components/ui/input-group";
import { Separator } from "#/lib/components/ui/separator";
import { ToggleGroup, ToggleGroupItem } from "#/lib/components/ui/toggle-group";
import { formatRupiah, formatRupiahInput, parseRupiahInput } from "#/lib/function/format";
import {
	computeShares,
	getAssignments,
	getItemTotal,
	getUnitAddOns,
	getUnitPrice,
	resizeItem,
	saveAssignments,
} from "#/lib/function/split";
import { itemCollection } from "#/lib/server/storage/table";

import type { Item } from "#/lib/types/item";
import type { Person } from "#/lib/types/person";

interface ItemSheetProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	/** The live item. When it becomes `undefined` (deleted), the sheet closes. */
	item: Item | undefined;
	/** People of the item's bill, in display order. */
	people: Person[];
}

/**
 * Everything you can do to one item: edit its details, choose who pays, and
 * delete it. Every valid change is saved at once, so there is no save button.
 */
export function ItemSheet({ open, onOpenChange, item, people }: Readonly<ItemSheetProps>) {
	const [deleteOpen, setDeleteOpen] = useState(false);
	// Keep the last item so the content stays put while the sheet animates closed.
	const [shown, setShown] = useState(item);
	if (item && item !== shown) setShown(item);

	if (!shown) return null;

	return (
		<>
			<ResponsiveDialog
				open={open && item !== undefined}
				onOpenChange={onOpenChange}
				title={shown.name || "Item"}
				description={describeCost(shown)}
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
							Delete item
						</Button>
					</>
				}
			>
				<div className="flex flex-col gap-4">
					<DetailsFields item={shown} />
					<AddOns item={shown} />
					<Separator />
					<WhoPays item={shown} people={people} />
				</div>
			</ResponsiveDialog>
			<ConfirmDeleteDialog
				open={deleteOpen}
				onOpenChange={setDeleteOpen}
				title={`Delete "${shown.name}"?`}
				description="This item will be removed from the bill. This action cannot be undone."
				onConfirm={() => {
					onOpenChange(false);
					itemCollection.delete(shown.id);
				}}
			/>
		</>
	);
}

/** "2 × Rp 8.000 = Rp 16.000", with the add-ons in between when there are any. */
function describeCost(item: Item): string {
	const base = item.amount * item.price;
	const total = getItemTotal(item);
	const extra = total > base ? ` + ${formatRupiah(total - base)} add-ons` : "";
	return `${item.amount} × ${formatRupiah(item.price)}${extra} = ${formatRupiah(total)}`;
}

function updateItem(item: Item, patch: Partial<Pick<Item, "name" | "amount" | "price">>) {
	itemCollection.update(item.id, (draft) => {
		Object.assign(draft, patch);
		// Keep the per-unit data in step with the amount.
		if (patch.amount !== undefined) Object.assign(draft, resizeItem(item, patch.amount));
	});
}

/**
 * Name, amount and price. Each field keeps its own text, so the user can pass
 * through invalid values (an empty name, a cleared price) while typing. Only
 * valid values are saved.
 */
function DetailsFields({ item }: Readonly<{ item: Item }>) {
	const [name, setName] = useState(item.name);
	const [amountText, setAmountText] = useState(String(item.amount));
	const [price, setPrice] = useState(item.price);

	const nameError = name.trim() ? undefined : "Name is required.";
	const amountError = Number(amountText) >= 1 ? undefined : "Amount must be at least 1.";
	const priceError = Number.isNaN(price) ? "Price is required." : undefined;

	const setAmount = (text: string) => {
		const digits = text.replace(/\D/g, "");
		setAmountText(digits);
		const next = Number(digits);
		if (next >= 1 && next !== item.amount) updateItem(item, { amount: next });
	};

	return (
		<FieldGroup className="gap-4">
			<Field data-invalid={!!nameError}>
				<FieldLabel htmlFor="item-name">Name</FieldLabel>
				<Input
					id="item-name"
					value={name}
					autoComplete="off"
					onChange={(event) => {
						setName(event.target.value);
						const trimmed = event.target.value.trim();
						if (trimmed) updateItem(item, { name: trimmed });
					}}
					aria-invalid={!!nameError}
				/>
				{nameError && <FieldError>{nameError}</FieldError>}
			</Field>
			<div className="grid grid-cols-[8rem_1fr] gap-3">
				<Field data-invalid={!!amountError}>
					<FieldLabel htmlFor="item-amount">Amount</FieldLabel>
					<InputGroup>
						<InputGroupAddon>
							<InputGroupButton
								size="icon-xs"
								// Not `disabled`: a disabled control dims the whole InputGroup.
								className="aria-disabled:opacity-50"
								aria-disabled={!(Number(amountText) > 1)}
								onClick={() => {
									if (Number(amountText) > 1) setAmount(String(Number(amountText) - 1));
								}}
								aria-label="Decrease amount"
							>
								<MinusIcon />
							</InputGroupButton>
						</InputGroupAddon>
						<InputGroupInput
							id="item-amount"
							className="text-center tabular-nums"
							inputMode="numeric"
							autoComplete="off"
							value={amountText}
							onChange={(event) => setAmount(event.target.value)}
							aria-invalid={!!amountError}
						/>
						<InputGroupAddon align="inline-end">
							<InputGroupButton
								size="icon-xs"
								onClick={() => setAmount(String((Number(amountText) || item.amount) + 1))}
								aria-label="Increase amount"
							>
								<PlusIcon />
							</InputGroupButton>
						</InputGroupAddon>
					</InputGroup>
					{amountError && <FieldError>{amountError}</FieldError>}
				</Field>
				<Field data-invalid={!!priceError}>
					<FieldLabel htmlFor="item-price">Price per unit</FieldLabel>
					<InputGroup>
						<InputGroupAddon>
							<InputGroupText>Rp</InputGroupText>
						</InputGroupAddon>
						<InputGroupInput
							id="item-price"
							inputMode="numeric"
							autoComplete="off"
							value={formatRupiahInput(price)}
							onChange={(event) => {
								const next = parseRupiahInput(event.target.value);
								setPrice(next);
								if (!Number.isNaN(next)) updateItem(item, { price: next });
							}}
							aria-invalid={!!priceError}
						/>
					</InputGroup>
					{priceError && <FieldError>{priceError}</FieldError>}
				</Field>
			</div>
		</FieldGroup>
	);
}

/** Who pays for the whole item, plus an optional split per unit. */
function WhoPays({ item, people }: Readonly<{ item: Item; people: Person[] }>) {
	const assignments = getAssignments(item);

	if (!people.length) {
		return (
			<Empty className="p-4">
				<EmptyHeader>
					<EmptyMedia variant="icon">
						<UsersIcon />
					</EmptyMedia>
					<EmptyTitle>No people yet</EmptyTitle>
					<EmptyDescription>Add people to the bill before choosing who pays.</EmptyDescription>
				</EmptyHeader>
			</Empty>
		);
	}

	const order = people.map((person) => person.id);
	const unitsOf = (personId: string) =>
		assignments.filter((unit) => unit.includes(personId)).length;
	// People who pay for every unit. People on only some units are not pressed.
	const payingAll = order.filter((id) => unitsOf(id) === assignments.length);
	const save = (next: string[][]) => saveAssignments(item.id, next);

	const { shares, unassigned } = computeShares([item]);

	return (
		<FieldSet className="gap-3">
			<div className="flex items-center justify-between gap-2">
				<FieldLegend variant="label" className="mb-0">
					Who pays
				</FieldLegend>
				<div className="flex gap-1">
					<Button
						type="button"
						variant="ghost"
						size="sm"
						onClick={() => save(assignments.map(() => [...order]))}
					>
						<UsersIcon data-icon="inline-start" />
						Everyone
					</Button>
					<Button
						type="button"
						variant="ghost"
						size="sm"
						disabled={assignments.every((unit) => !unit.length)}
						onClick={() => save(assignments.map(() => []))}
					>
						<XIcon data-icon="inline-start" />
						Clear
					</Button>
				</div>
			</div>

			<ToggleGroup
				multiple
				variant="outline"
				className="flex-wrap"
				value={payingAll}
				onValueChange={(next) => {
					// A newly pressed person pays for every unit; an unpressed one for none.
					// Keep the bill's people order so saved lists are stable.
					save(
						assignments.map((unit) =>
							order.filter((id) =>
								next.includes(id) ? true : payingAll.includes(id) ? false : unit.includes(id),
							),
						),
					);
				}}
			>
				{people.map((person) => (
					<PersonToggle
						key={person.id}
						person={person}
						pressed={payingAll.includes(person.id)}
						partial={
							unitsOf(person.id) > 0 && !payingAll.includes(person.id)
								? `${unitsOf(person.id)}/${assignments.length}`
								: undefined
						}
					/>
				))}
			</ToggleGroup>

			<ul className="flex flex-col gap-1">
				{people
					.filter((person) => shares.has(person.id))
					.map((person) => (
						<li key={person.id} className="flex justify-between gap-4">
							<span>{person.name}</span>
							<span className="font-medium tabular-nums">
								{formatRupiah(shares.get(person.id) ?? 0)}
							</span>
						</li>
					))}
				{unassigned > 0 && (
					<li className="flex justify-between gap-4 text-muted-foreground">
						<span>Unassigned</span>
						<span className="tabular-nums">{formatRupiah(unassigned)}</span>
					</li>
				)}
			</ul>

			{item.amount > 1 && (
				<UnitSplit item={item} people={people} assignments={assignments} onChange={save} />
			)}
		</FieldSet>
	);
}

function UnitSplit({
	item,
	people,
	assignments,
	onChange,
}: Readonly<{
	item: Item;
	people: Person[];
	assignments: string[][];
	onChange: (next: string[][]) => void;
}>) {
	const order = people.map((person) => person.id);

	return (
		<Collapsible className="flex flex-col gap-2">
			<CollapsibleTrigger
				render={
					<Button type="button" variant="ghost" size="sm" className="group -ml-2.5 self-start" />
				}
			>
				<ChevronRightIcon
					data-icon="inline-start"
					className="transition-transform group-data-panel-open:rotate-90"
				/>
				Split by unit
			</CollapsibleTrigger>
			<CollapsibleContent>
				<ol className="flex flex-col gap-3 rounded-lg border p-3">
					{assignments.map((unit, index) => (
						// Units have no identity beyond their position.
						<li key={index} className="flex flex-col gap-2">
							<div className="flex justify-between gap-4">
								<span className="min-w-0">
									<span className="font-medium">Unit {index + 1}</span>
									{getUnitAddOns(item, index).map((addOn) => (
										<span key={addOn.id} className="text-muted-foreground">
											{" "}
											+ {addOn.name || "Add-on"}
										</span>
									))}
								</span>
								<span className="text-muted-foreground tabular-nums">
									{unit.length
										? `${formatRupiah(getUnitPrice(item, index) / unit.length)}${unit.length > 1 ? " each" : ""}`
										: "Unassigned"}
								</span>
							</div>
							<ToggleGroup
								multiple
								variant="outline"
								size="sm"
								className="flex-wrap"
								spacing={1}
								value={unit}
								aria-label={`Who pays for unit ${index + 1}`}
								onValueChange={(next) =>
									onChange(
										assignments.map((current, position) =>
											position === index ? order.filter((id) => next.includes(id)) : current,
										),
									)
								}
							>
								{people.map((person) => (
									<PersonToggle
										key={person.id}
										person={person}
										pressed={unit.includes(person.id)}
									/>
								))}
							</ToggleGroup>
						</li>
					))}
				</ol>
			</CollapsibleContent>
		</Collapsible>
	);
}

function PersonToggle({
	person,
	pressed,
	partial,
}: Readonly<{
	person: Person;
	pressed: boolean;
	/** Shown when the person pays for only some units, e.g. "1/3". */
	partial?: string;
}>) {
	return (
		<ToggleGroupItem value={person.id}>
			{pressed && <CheckIcon data-icon="inline-start" />}
			{person.name}
			{partial && <Badge variant="secondary">{partial}</Badge>}
		</ToggleGroupItem>
	);
}
