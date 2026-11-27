import { PlusIcon, XIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "#/lib/components/ui/button";
import {
	Field,
	FieldDescription,
	FieldError,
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
import { formatRupiahInput, parseRupiahInput } from "#/lib/function/format";
import { itemCollection } from "#/lib/server/storage/table";

import type { AddOn, Item } from "#/lib/types/item";

function saveAddOns(itemId: string, change: (addOns: AddOn[]) => AddOn[]) {
	itemCollection.update(itemId, (draft) => {
		draft.addOns = change(draft.addOns ?? []);
	});
}

function updateAddOn(itemId: string, addOnId: string, patch: Partial<Omit<AddOn, "id">>) {
	saveAddOns(itemId, (addOns) =>
		addOns.map((addOn) => (addOn.id === addOnId ? { ...addOn, ...patch } : addOn)),
	);
}

/**
 * Extras on some units of the item, such as extra sugar on one of two drinks.
 * The people who pay for a unit pay for its add-ons too. Saved as you type.
 */
export function AddOns({ item }: Readonly<{ item: Item }>) {
	// The add-on just created, so its name field takes the focus.
	const [newId, setNewId] = useState<string>();
	const addOns = item.addOns ?? [];

	return (
		<FieldSet className="gap-3">
			<div className="flex items-center justify-between gap-2">
				<FieldLegend variant="label" className="mb-0">
					Add-ons
				</FieldLegend>
				<Button
					type="button"
					variant="ghost"
					size="sm"
					onClick={() => {
						const id = crypto.randomUUID();
						// With one unit there is nothing to choose, so the add-on goes on it.
						const units = item.amount === 1 ? [0] : [];
						saveAddOns(item.id, (current) => [...current, { id, name: "", price: 0, units }]);
						setNewId(id);
					}}
				>
					<PlusIcon data-icon="inline-start" />
					Add
				</Button>
			</div>
			{addOns.length > 0 ? (
				<ul className="flex flex-col gap-3">
					{addOns.map((addOn) => (
						<AddOnRow key={addOn.id} item={item} addOn={addOn} autoFocus={addOn.id === newId} />
					))}
				</ul>
			) : (
				<FieldDescription>
					Extras with their own price, like extra sugar or a topping.
				</FieldDescription>
			)}
		</FieldSet>
	);
}

function AddOnRow({
	item,
	addOn,
	autoFocus,
}: Readonly<{ item: Item; addOn: AddOn; autoFocus: boolean }>) {
	// Each field keeps its own text, so the user can pass through invalid values while typing.
	const [name, setName] = useState(addOn.name);
	const [price, setPrice] = useState(addOn.price);
	const nameError = name.trim() ? undefined : "Name is required.";
	const priceError = Number.isNaN(price) ? "Price is required." : undefined;
	const label = addOn.name || "this add-on";

	return (
		<li className="flex flex-col gap-2 rounded-lg border p-3">
			<div className="flex items-start gap-2">
				<Field data-invalid={!!nameError} className="min-w-0 flex-1">
					<Input
						placeholder="Extra sugar"
						aria-label="Add-on name"
						autoComplete="off"
						autoFocus={autoFocus}
						value={name}
						onChange={(event) => {
							setName(event.target.value);
							const trimmed = event.target.value.trim();
							if (trimmed) updateAddOn(item.id, addOn.id, { name: trimmed });
						}}
						aria-invalid={!!nameError}
					/>
					{nameError && <FieldError>{nameError}</FieldError>}
				</Field>
				<Field data-invalid={!!priceError} className="w-32 shrink-0">
					<InputGroup>
						<InputGroupAddon>
							<InputGroupText>Rp</InputGroupText>
						</InputGroupAddon>
						<InputGroupInput
							aria-label="Add-on price per unit"
							inputMode="numeric"
							autoComplete="off"
							value={formatRupiahInput(price)}
							onChange={(event) => {
								const next = parseRupiahInput(event.target.value);
								setPrice(next);
								if (!Number.isNaN(next)) updateAddOn(item.id, addOn.id, { price: next });
							}}
							aria-invalid={!!priceError}
						/>
					</InputGroup>
					{priceError && <FieldError>{priceError}</FieldError>}
				</Field>
				<Button
					type="button"
					variant="ghost"
					size="icon"
					aria-label={`Remove ${label}`}
					onClick={() =>
						saveAddOns(item.id, (current) => current.filter((other) => other.id !== addOn.id))
					}
				>
					<XIcon />
				</Button>
			</div>
			{item.amount > 1 && (
				<div className="flex flex-col gap-1.5">
					<ToggleGroup
						multiple
						variant="outline"
						size="sm"
						spacing={1}
						className="flex-wrap"
						aria-label={`Units with ${label}`}
						value={addOn.units.map(String)}
						onValueChange={(next) =>
							updateAddOn(item.id, addOn.id, {
								units: next.map(Number).sort((a, b) => a - b),
							})
						}
					>
						{Array.from({ length: item.amount }, (_, index) => (
							// Units have no identity beyond their position.
							<ToggleGroupItem key={index} value={String(index)}>
								Unit {index + 1}
							</ToggleGroupItem>
						))}
					</ToggleGroup>
					{!addOn.units.length && (
						<FieldDescription>Choose the units that have it.</FieldDescription>
					)}
				</div>
			)}
		</li>
	);
}
