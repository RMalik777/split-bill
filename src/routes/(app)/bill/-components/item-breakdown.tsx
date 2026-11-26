import type { ReactNode } from "react";

import { TableCell, TableRow } from "#/lib/components/ui/table";
import { formatRupiah } from "#/lib/function/format";
import { getAssignments } from "#/lib/function/split";
import { cn } from "#/lib/utils";

import type { Item } from "#/lib/types/item";

import { useBillPeople } from "./bill-people";

interface ItemBreakdownProps {
	item: Item;
	/** Visible column IDs of the items table, in order. */
	columnIds: string[];
}

/**
 * Read-only per-unit rows under an item with an amount above 1. Each cell
 * lands in the matching column of the items table. Assigning happens in the
 * assign dialog, opened from the People cell.
 */
export function ItemBreakdown({ item, columnIds }: Readonly<ItemBreakdownProps>) {
	const people = useBillPeople();
	const assignments = getAssignments(item);
	const nameOf = new Map(people.map((person) => [person.id, person.name]));

	return assignments.map((personIds, index) => (
		<SubRow
			// Units have no identity beyond their position.
			key={index}
			columnIds={columnIds}
			last={index === assignments.length - 1}
			cells={{
				// `pl-7` matches the expand button plus gap in the Name cell.
				name: <span className="pl-7 text-muted-foreground">Unit {index + 1}</span>,
				amount: <div className="text-right text-muted-foreground">1</div>,
				price: <div className="text-right text-muted-foreground">{formatRupiah(item.price)}</div>,
				total: (
					<div className="text-right text-muted-foreground">
						{personIds.length > 1
							? `${formatRupiah(item.price / personIds.length)} each`
							: formatRupiah(item.price)}
					</div>
				),
				people: personIds.length ? (
					<span>{personIds.map((id) => nameOf.get(id)).join(", ")}</span>
				) : (
					<span className="text-muted-foreground">Unassigned</span>
				),
			}}
		/>
	));
}

function SubRow({
	columnIds,
	cells,
	last,
}: Readonly<{ columnIds: string[]; cells: Partial<Record<string, ReactNode>>; last: boolean }>) {
	return (
		<TableRow className={cn("bg-muted/40 hover:bg-muted/40", !last && "border-b-0")}>
			{columnIds.map((id) => (
				<TableCell key={id} className="py-1.5">
					{cells[id]}
				</TableCell>
			))}
		</TableRow>
	);
}
