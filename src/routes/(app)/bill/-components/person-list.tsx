import { ChevronRightIcon, UsersIcon } from "lucide-react";
import { useState } from "react";

import { PersonSheet } from "#/lib/components/dialog/person-sheet";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/lib/components/ui/empty";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/lib/components/ui/item";
import { formatRupiah } from "#/lib/function/format";
import { computeBillShares, getPersonItemLines } from "#/lib/function/split";

import type { Charge } from "#/lib/types/charge";
import type { Item as BillItem } from "#/lib/types/item";
import type { Person } from "#/lib/types/person";

interface PersonListProps {
	people: Person[];
	/** Items of the bill. */
	items: BillItem[];
	/** Charges of the bill. */
	charges: Charge[];
}

/** One tappable row per person. Tapping a row opens the person sheet. */
export function PersonList({ people, items, charges }: Readonly<PersonListProps>) {
	const [selectedId, setSelectedId] = useState<string>();
	const [open, setOpen] = useState(false);
	const selected = people.find((person) => person.id === selectedId);
	const { shares } = computeBillShares(
		items,
		charges,
		people.map((person) => person.id),
	);

	return (
		<>
			{people.length ? (
				<ItemGroup className="gap-2">
					{people.map((person) => {
						const count = getPersonItemLines(items, person.id).length;
						return (
							<Item
								key={person.id}
								variant="outline"
								role="listitem"
								// Item only adds a hover color to links, so buttons get it here.
								className="text-left hover:bg-muted"
								render={
									<button
										type="button"
										onClick={() => {
											setSelectedId(person.id);
											setOpen(true);
										}}
									/>
								}
							>
								<ItemContent className="min-w-0">
									<ItemTitle className="w-full justify-between">
										<span className="truncate">{person.name}</span>
										<span className="tabular-nums">{formatRupiah(shares.get(person.id) ?? 0)}</span>
									</ItemTitle>
									<ItemDescription>
										{count ? `${count} ${count === 1 ? "item" : "items"}` : "No items"}
									</ItemDescription>
								</ItemContent>
								<ItemActions>
									<ChevronRightIcon className="text-muted-foreground" />
								</ItemActions>
							</Item>
						);
					})}
				</ItemGroup>
			) : (
				<Empty className="border">
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<UsersIcon />
						</EmptyMedia>
						<EmptyTitle>No people yet</EmptyTitle>
						<EmptyDescription>Add everyone who shares this bill.</EmptyDescription>
					</EmptyHeader>
				</Empty>
			)}
			<PersonSheet
				open={open}
				onOpenChange={setOpen}
				person={selected}
				people={people}
				items={items}
				charges={charges}
			/>
		</>
	);
}
