import { createContext, use } from "react";

import type { Item } from "#/lib/types/item";
import type { Person } from "#/lib/types/person";

// The bill page provides its people and items once, so table cells and the
// dialogs they open can use them without each running its own query.
export const BillDataContext = createContext<{ people: Person[]; items: Item[] }>({
	people: [],
	items: [],
});

export function useBillPeople() {
	return use(BillDataContext).people;
}

export function useBillItems() {
	return use(BillDataContext).items;
}
