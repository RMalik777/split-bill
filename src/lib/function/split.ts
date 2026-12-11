import { itemCollection } from "#/lib/server/storage/table";

import type { Charge } from "#/lib/types/charge";
import type { AddOn, Item } from "#/lib/types/item";

/** One entry per unit of the item, padded with empty lists or cut to `amount`. */
export function getAssignments(item: Pick<Item, "amount" | "assignments">): string[][] {
	return Array.from({ length: item.amount }, (_, index) => item.assignments?.[index] ?? []);
}

/** The add-ons on one unit of the item. */
export function getUnitAddOns(item: Pick<Item, "addOns">, index: number): AddOn[] {
	return item.addOns?.filter((addOn) => addOn.units.includes(index)) ?? [];
}

/** What one unit costs: the item price plus the add-ons on that unit. */
export function getUnitPrice(item: Pick<Item, "price" | "addOns">, index: number): number {
	return getUnitAddOns(item, index).reduce((sum, addOn) => sum + addOn.price, item.price);
}

/** What the whole item costs, add-ons included. */
export function getItemTotal(item: Pick<Item, "amount" | "price" | "addOns">): number {
	let total = 0;
	for (let index = 0; index < item.amount; index++) total += getUnitPrice(item, index);
	return total;
}

/**
 * The per-unit data of the item for a new amount: one assignment list per unit,
 * and add-ons without the units that no longer exist.
 */
export function resizeItem(
	item: Pick<Item, "assignments" | "addOns">,
	amount: number,
): Pick<Item, "assignments" | "addOns"> {
	return {
		assignments: getAssignments({ ...item, amount }),
		addOns: item.addOns?.map((addOn) => ({
			...addOn,
			units: addOn.units.filter((index) => index < amount),
		})),
	};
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

/** The fields that decide what an item costs and who pays for it. */
type ItemCost = Pick<Item, "amount" | "price" | "assignments" | "addOns">;

/** Each unit's price is split equally between the people assigned to it. */
export function computeShares(items: ItemCost[]): {
	shares: Map<string, number>;
	unassigned: number;
} {
	const shares = new Map<string, number>();
	let unassigned = 0;
	for (const item of items) {
		for (const [index, personIds] of getAssignments(item).entries()) {
			const price = getUnitPrice(item, index);
			if (!personIds.length) {
				unassigned += price;
				continue;
			}
			const share = price / personIds.length;
			for (const id of personIds) shares.set(id, (shares.get(id) ?? 0) + share);
		}
	}
	return { shares, unassigned };
}

export type PersonItemLine = {
	item: Item;
	/** The units of the item this person pays for, with how many people share each. */
	units: { index: number; sharedBy: number; addOns: AddOn[] }[];
	amount: number;
};

/** What one person pays for, item by item. */
export function getPersonItemLines(items: Item[], personId: string): PersonItemLine[] {
	const lines: PersonItemLine[] = [];
	for (const item of items) {
		const units = getAssignments(item).flatMap((personIds, index) =>
			personIds.includes(personId)
				? [{ index, sharedBy: personIds.length, addOns: getUnitAddOns(item, index) }]
				: [],
		);
		if (!units.length) continue;
		const amount = units.reduce(
			(sum, unit) => sum + getUnitPrice(item, unit.index) / unit.sharedBy,
			0,
		);
		lines.push({ item, units, amount });
	}
	return lines;
}

/** What the items of the bill cost before charges. */
export function getSubtotal(items: Pick<Item, "amount" | "price" | "addOns">[]): number {
	return items.reduce((sum, item) => sum + getItemTotal(item), 0);
}

/**
 * The charge in rupiah. A percent charge is taken from the item subtotal. A discount is negative, so adding it to a total lowers the total.
 */
export function getChargeAmount(
	charge: Pick<Charge, "kind" | "value" | "discount">,
	subtotal: number,
): number {
	const amount = charge.kind === "percent" ? (subtotal * charge.value) / 100 : charge.value;
	return charge.discount ? -amount : amount;
}

/**
 * Who pays how much of one charge. An equal charge is split between all
 * `personIds`. A proportional charge follows each person's item share, so the
 * part that matches unassigned items stays unassigned.
 */
export function splitCharge(
	charge: Pick<Charge, "kind" | "value" | "split" | "discount">,
	items: ItemCost[],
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
	items: ItemCost[],
	charges: Pick<Charge, "kind" | "value" | "split" | "discount">[],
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

/**
 * What one person pays of each charge, negative for a discount. Charges they
 * pay nothing of are left out.
 */
export function getPersonChargeLines(
	charges: Charge[],
	items: Item[],
	personIds: string[],
	personId: string,
): PersonChargeLine[] {
	return charges.flatMap((charge) => {
		const amount = splitCharge(charge, items, personIds).shares.get(personId) ?? 0;
		return amount !== 0 ? [{ charge, amount }] : [];
	});
}
