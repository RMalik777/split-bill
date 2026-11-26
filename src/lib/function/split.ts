import { itemCollection } from "#/lib/server/storage/table";

import type { Item } from "#/lib/types/item";

/** One entry per unit of the item, padded with empty lists or cut to `amount`. */
export function getAssignments(item: Pick<Item, "amount" | "assignments">): string[][] {
	return Array.from({ length: item.amount }, (_, index) => item.assignments?.[index] ?? []);
}

export function saveAssignments(itemId: string, assignments: string[][]) {
	itemCollection.update(itemId, (draft) => {
		draft.assignments = assignments;
	});
}

/** IDs of everyone assigned to at least one unit of the item. */
export function getItemPeople(item: Item): string[] {
	return [...new Set(getAssignments(item).flat())];
}

/** Each unit's price is split equally between the people assigned to it. */
export function computeShares(items: Pick<Item, "amount" | "price" | "assignments">[]): {
	shares: Map<string, number>;
	unassigned: number;
} {
	const shares = new Map<string, number>();
	let unassigned = 0;
	for (const item of items) {
		for (const personIds of getAssignments(item)) {
			if (!personIds.length) {
				unassigned += item.price;
				continue;
			}
			const share = item.price / personIds.length;
			for (const id of personIds) shares.set(id, (shares.get(id) ?? 0) + share);
		}
	}
	return { shares, unassigned };
}

export type PersonItemLine = {
	item: Item;
	/** The units of the item this person pays for, with how many people share each. */
	units: { index: number; sharedBy: number }[];
	amount: number;
};

/** What one person pays for, item by item. */
export function getPersonItemLines(items: Item[], personId: string): PersonItemLine[] {
	const lines: PersonItemLine[] = [];
	for (const item of items) {
		const units = getAssignments(item).flatMap((personIds, index) =>
			personIds.includes(personId) ? [{ index, sharedBy: personIds.length }] : [],
		);
		if (!units.length) continue;
		const amount = units.reduce((sum, unit) => sum + item.price / unit.sharedBy, 0);
		lines.push({ item, units, amount });
	}
	return lines;
}
