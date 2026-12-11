import { chargeCollection } from "#/lib/server/storage/table";

import type { ChargeFormValues } from "#/lib/schemas/charge";
import type { Charge } from "#/lib/types/charge";

export function addCharge(billId: string, values: ChargeFormValues) {
	chargeCollection.insert({ id: crypto.randomUUID(), billId, ...values });
}

export function updateCharge(
	chargeId: string,
	patch: Partial<Pick<Charge, "name" | "kind" | "value" | "split" | "discount">>,
) {
	chargeCollection.update(chargeId, (draft) => {
		Object.assign(draft, patch);
	});
}

export function deleteCharge(chargeId: string) {
	chargeCollection.delete(chargeId);
}
