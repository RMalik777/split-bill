import { ChevronRightIcon, ReceiptIcon } from "lucide-react";
import { useState } from "react";

import { ItemSheet } from "#/lib/components/dialog/item-sheet";
import { Badge } from "#/lib/components/ui/badge";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/lib/components/ui/empty";
import {
	Item as ItemRoot,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/lib/components/ui/item";
import { formatRupiah } from "#/lib/function/format";
import { getAssignments, getItemPeople, getItemTotal } from "#/lib/function/split";

import type { Item } from "#/lib/types/item";
import type { Person } from "#/lib/types/person";

interface ItemListProps {
	items: Item[];
	/** People of the bill, in display order. */
	people: Person[];
}

/** One tappable row per item. Tapping a row opens the item sheet. */
export function ItemList({ items, people }: Readonly<ItemListProps>) {
	const [selectedId, setSelectedId] = useState<string>();
	const [open, setOpen] = useState(false);
	const selected = items.find((item) => item.id === selectedId);

	return (
		<>
			{items.length ? (
				<ItemGroup className="gap-2">
					{items.map((item) => (
						<ItemRow
							key={item.id}
							item={item}
							people={people}
							onSelect={() => {
								setSelectedId(item.id);
								setOpen(true);
							}}
						/>
					))}
				</ItemGroup>
			) : (
				<Empty className="border">
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<ReceiptIcon />
						</EmptyMedia>
						<EmptyTitle>No items yet</EmptyTitle>
						<EmptyDescription>Add the items on the receipt to start splitting.</EmptyDescription>
					</EmptyHeader>
				</Empty>
			)}
			<ItemSheet open={open} onOpenChange={setOpen} item={selected} people={people} />
		</>
	);
}

function ItemRow({
	item,
	people,
	onSelect,
}: Readonly<{ item: Item; people: Person[]; onSelect: () => void }>) {
	const assigned = new Set(getItemPeople(item));
	const names = people.filter((person) => assigned.has(person.id)).map((person) => person.name);
	const unassignedUnits = getAssignments(item).filter((unit) => !unit.length).length;
	// Add-ons on no unit cost nothing, and a blank name has nothing to show.
	const addOns = (item.addOns ?? []).filter((addOn) => addOn.units.length && addOn.name);

	return (
		<ItemRoot
			variant="outline"
			role="listitem"
			// Item only adds a hover color to links, so buttons get it here.
			className="text-left hover:bg-muted"
			render={<button type="button" onClick={onSelect} />}
		>
			<ItemContent className="min-w-0">
				<ItemTitle className="w-full justify-between">
					<span className="truncate">{item.name}</span>
					<span className="tabular-nums">{formatRupiah(getItemTotal(item))}</span>
				</ItemTitle>
				<ItemDescription className="flex items-center justify-between gap-2">
					{names.length ? (
						<span className="truncate">{names.join(", ")}</span>
					) : (
						<Badge variant="destructive">Unassigned</Badge>
					)}
					{item.amount > 1 && (
						<span className="shrink-0 tabular-nums">
							{item.amount} × {formatRupiah(item.price)}
						</span>
					)}
				</ItemDescription>
				{addOns.length > 0 && (
					<ItemDescription className="truncate">
						{addOns.map((addOn) => `+ ${addOn.name}`).join(", ")}
					</ItemDescription>
				)}
				{names.length > 0 && unassignedUnits > 0 && (
					<Badge variant="destructive">
						{unassignedUnits}/{item.amount} units unassigned
					</Badge>
				)}
			</ItemContent>
			<ItemActions>
				<ChevronRightIcon className="text-muted-foreground" />
			</ItemActions>
		</ItemRoot>
	);
}
