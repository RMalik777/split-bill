import {
	billCollection,
	chargeCollection,
	itemCollection,
	personCollection,
} from "#/lib/server/storage/table";
import { formatDate } from "#/lib/function/format";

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
