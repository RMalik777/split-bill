import { ChevronRightIcon } from "lucide-react";
import { useState } from "react";

import { ChargeSheet } from "#/lib/components/dialog/charge-sheet";
import { Badge } from "#/lib/components/ui/badge";
import { Empty, EmptyDescription, EmptyHeader } from "#/lib/components/ui/empty";
import {
	Item as ItemRoot,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/lib/components/ui/item";
import { formatPercent, formatRupiah } from "#/lib/function/format";
import { getChargeAmount, getSubtotal } from "#/lib/function/split";

import type { Charge } from "#/lib/types/charge";
import type { Item } from "#/lib/types/item";
import type { Person } from "#/lib/types/person";

interface ChargeListProps {
	charges: Charge[];
	items: Item[];
	people: Person[];
}

/** One tappable row per charge. Tapping a row opens the charge sheet. */
export function ChargeList({ charges, items, people }: Readonly<ChargeListProps>) {
	const [selectedId, setSelectedId] = useState<string>();
	const [open, setOpen] = useState(false);
	const selected = charges.find((charge) => charge.id === selectedId);
	const subtotal = getSubtotal(items);

	return (
		<>
			{charges.length ? (
				<ItemGroup className="gap-2">
					{charges.map((charge) => (
						<ItemRoot
							key={charge.id}
							variant="outline"
							role="listitem"
							// Item only adds a hover color to links, so buttons get it here.
							className="text-left hover:bg-muted"
							render={
								<button
									type="button"
									onClick={() => {
										setSelectedId(charge.id);
										setOpen(true);
									}}
								/>
							}
						>
							<ItemContent className="min-w-0">
								<ItemTitle className="w-full justify-between">
									<span className="truncate">{charge.name}</span>
									<span className="tabular-nums">
										{formatRupiah(getChargeAmount(charge, subtotal))}
									</span>
								</ItemTitle>
								<ItemDescription className="flex items-center gap-2">
									{charge.kind === "percent" && (
										<Badge variant="secondary">{formatPercent(charge.value)}</Badge>
									)}
									<span>{charge.split === "equal" ? "Split equally" : "Split proportionally"}</span>
								</ItemDescription>
							</ItemContent>
							<ItemActions>
								<ChevronRightIcon className="text-muted-foreground" />
							</ItemActions>
						</ItemRoot>
					))}
				</ItemGroup>
			) : (
				<Empty className="border border-dashed p-4">
					<EmptyHeader>
						<EmptyDescription>No tax, service, tip or discount.</EmptyDescription>
					</EmptyHeader>
				</Empty>
			)}
			<ChargeSheet
				open={open}
				onOpenChange={setOpen}
				charge={selected}
				items={items}
				people={people}
			/>
		</>
	);
}
