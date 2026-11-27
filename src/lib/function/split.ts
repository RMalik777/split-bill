import { itemCollection } from "#/lib/server/storage/table";

import type { Charge } from "#/lib/types/charge";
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

/** What the items of the bill cost before charges. */
export function getSubtotal(items: Pick<Item, "amount" | "price">[]): number {
	return items.reduce((sum, item) => sum + item.price * item.amount, 0);
}

/** The charge in rupiah. A percent charge is taken from the item subtotal. */
export function getChargeAmount(charge: Pick<Charge, "kind" | "value">, subtotal: number): number {
	return charge.kind === "percent" ? (subtotal * charge.value) / 100 : charge.value;
}

/**
 * Who pays how much of one charge. An equal charge is split between all
 * `personIds`. A proportional charge follows each person's item share, so the
 * part that matches unassigned items stays unassigned.
 */
export function splitCharge(
	charge: Pick<Charge, "kind" | "value" | "split">,
	items: Pick<Item, "amount" | "price" | "assignments">[],
	personIds: string[],
): { amount: number; shares: Map<string, number>; unassigned: number } {
	const subtotal = getSubtotal(items);
	const amount = getChargeAmount(charge, subtotal);
	const shares = new Map<string, number>();

	if (charge.split === "equal") {
		if (!personIds.length) return { amount, shares, unassigned: amount };
		for (const id of personIds) shares.set(id, amount / personIds.length);
		return { amount, shares, unassigned: 0 };
	}

	if (!subtotal) return { amount, shares, unassigned: amount };
	const itemShares = computeShares(items);
	for (const [id, share] of itemShares.shares) shares.set(id, (amount * share) / subtotal);
	return { amount, shares, unassigned: (amount * itemShares.unassigned) / subtotal };
}

/** What each person pays for items and charges together. */
export function computeBillShares(
	items: Pick<Item, "amount" | "price" | "assignments">[],
	charges: Pick<Charge, "kind" | "value" | "split">[],
	personIds: string[],
): { shares: Map<string, number>; unassigned: number; total: number } {
	const itemShares = computeShares(items);
	const shares = new Map(itemShares.shares);
	let unassigned = itemShares.unassigned;
	let total = getSubtotal(items);
	for (const charge of charges) {
		const split = splitCharge(charge, items, personIds);
		for (const [id, share] of split.shares) shares.set(id, (shares.get(id) ?? 0) + share);
		unassigned += split.unassigned;
		total += split.amount;
	}
	return { shares, unassigned, total };
}

export type PersonChargeLine = { charge: Charge; amount: number };

/** What one person pays of each charge. Charges they pay nothing of are left out. */
export function getPersonChargeLines(
	charges: Charge[],
	items: Item[],
	personIds: string[],
	personId: string,
): PersonChargeLine[] {
	return charges.flatMap((charge) => {
		const amount = splitCharge(charge, items, personIds).shares.get(personId) ?? 0;
		return amount > 0 ? [{ charge, amount }] : [];
	});
}
