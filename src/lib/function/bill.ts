import {
	billCollection,
	chargeCollection,
	itemCollection,
	personCollection,
} from "#/lib/server/storage/table";
import { formatDate } from "#/lib/function/format";

import type { ScannedReceipt } from "#/lib/schemas/receipt";

const BILL_NAME_MAX_LENGTH = 80;

/**
 * Creates a bill that holds the items and charges read from a receipt. The bill is named after the place on the receipt, or gets the default name. Charges and add-ons of 0, such as an empty "Discount" line, are left out.
 */
export async function createBillFromReceipt(receipt: ScannedReceipt): Promise<string> {
	const billId = await createBill(receipt.place?.trim().slice(0, BILL_NAME_MAX_LENGTH));
	const charges = receipt.charges.filter((charge) => charge.value > 0);

	if (receipt.items.length) {
		itemCollection.insert(
			receipt.items.map(({ addOns, ...item }) => ({
				id: crypto.randomUUID(),
				billId,
				...item,
				addOns: addOns
					.filter((addOn) => addOn.price > 0)
					.map((addOn) => ({
						id: crypto.randomUUID(),
						name: addOn.name,
						price: addOn.price,
						// The receipt does not say which units have the add-on, so the
						// first ones get it. People can move it in the item sheet.
						units: Array.from({ length: Math.min(addOn.amount, item.amount) }, (_, i) => i),
					})),
			})),
		);
	}
	if (charges.length) {
		chargeCollection.insert(
			charges.map((charge) => ({
				id: crypto.randomUUID(),
				billId,
				...charge,
				split: "proportional" as const,
			})),
		);
	}

	return billId;
}

export async function createBill(name?: string): Promise<string> {
	await billCollection.preload();

	const now = Date.now();
	const id = crypto.randomUUID();
	billCollection.insert({
		id,
		name: name?.trim() || `Bill ${formatDate(now)}`,
		createdAt: now,
	});

	return id;
}

export function renameBill(billId: string, name: string) {
	const trimmed = name.trim();
	if (!trimmed) return;
	billCollection.update(billId, (draft) => {
		draft.name = trimmed;
	});
}

export function deleteBill(billId: string) {
	const itemIds = itemCollection.toArray
		.filter((item) => item.billId === billId)
		.map((item) => item.id);
	if (itemIds.length) itemCollection.delete(itemIds);
	const personIds = personCollection.toArray
		.filter((person) => person.billId === billId)
		.map((person) => person.id);
	if (personIds.length) personCollection.delete(personIds);
	const chargeIds = chargeCollection.toArray
		.filter((charge) => charge.billId === billId)
		.map((charge) => charge.id);
	if (chargeIds.length) chargeCollection.delete(chargeIds);
	billCollection.delete(billId);
}
