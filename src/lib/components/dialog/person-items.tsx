import { ReceiptIcon } from "lucide-react";

import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "#/lib/components/ui/dialog";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/lib/components/ui/empty";
import { Separator } from "#/lib/components/ui/separator";
import { formatRupiah } from "#/lib/function/format";
import { getPersonItemLines } from "#/lib/function/split";

import type { PersonItemLine } from "#/lib/function/split";
import type { Item } from "#/lib/types/item";
import type { Person } from "#/lib/types/person";

interface PersonItemsDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	person: Person;
	/** Items of the person's bill. */
	items: Item[];
}

/** Read-only list of what one person pays for. */
export function PersonItemsDialog({
	open,
	onOpenChange,
	person,
	items,
}: Readonly<PersonItemsDialogProps>) {
	const lines = getPersonItemLines(items, person.id);
	const total = lines.reduce((sum, line) => sum + line.amount, 0);

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>{person.name}</DialogTitle>
					<DialogDescription>
						{lines.length} {lines.length === 1 ? "item" : "items"} · {formatRupiah(total)}
					</DialogDescription>
				</DialogHeader>
				{lines.length ? (
					<div className="flex flex-col gap-3">
						<ul className="flex max-h-[50vh] flex-col gap-2 overflow-y-auto">
							{lines.map((line) => (
								<li key={line.item.id} className="flex items-start justify-between gap-4">
									<div className="flex min-w-0 flex-col">
										<span className="truncate">{line.item.name}</span>
										<span className="text-xs text-muted-foreground">{describeUnits(line)}</span>
									</div>
									<span className="font-medium tabular-nums">{formatRupiah(line.amount)}</span>
								</li>
							))}
						</ul>
						<Separator />
						<div className="flex justify-between gap-4 font-medium">
							<span>Total</span>
							<span className="tabular-nums">{formatRupiah(total)}</span>
						</div>
					</div>
				) : (
					<Empty>
						<EmptyHeader>
							<EmptyMedia variant="icon">
								<ReceiptIcon />
							</EmptyMedia>
							<EmptyTitle>Nothing assigned</EmptyTitle>
							<EmptyDescription>
								Assign items to {person.name} from the items table.
							</EmptyDescription>
						</EmptyHeader>
					</Empty>
				)}
			</DialogContent>
		</Dialog>
	);
}

/** E.g. "Shared by 3", or "Unit 1, unit 3 (1/2)". */
function describeUnits({ item, units }: PersonItemLine): string {
	const split = (sharedBy: number) => (sharedBy > 1 ? ` (1/${sharedBy})` : "");
	if (item.amount === 1) {
		const sharedBy = units[0]?.sharedBy ?? 1;
		return sharedBy > 1 ? `Shared by ${sharedBy}` : "Whole item";
	}
	return units
		.map(
			(unit, position) => `${position ? "unit" : "Unit"} ${unit.index + 1}${split(unit.sharedBy)}`,
		)
		.join(", ");
}
