import { createCollection, localStorageCollectionOptions } from "@tanstack/react-db";

import type { Item } from "#/lib/types/item";
import type { Bill } from "#/lib/types/bill";
import type { Person } from "#/lib/types/person";

// Client-only: localStorage does not exist on the server.
// Routes that read this collection must set `ssr: false`.
export const itemCollection = createCollection(
	localStorageCollectionOptions<Item>({
		id: "items",
		storageKey: "splitter-items",
		getKey: (item) => item.id,
	}),
);

export const billCollection = createCollection(
	localStorageCollectionOptions<Bill>({
		id: "bill",
		storageKey: "splitter-bill",
		getKey: (item) => item.id,
	}),
);

export const personCollection = createCollection(
	localStorageCollectionOptions<Person>({
		id: "people",
		storageKey: "splitter-people",
		getKey: (person) => person.id,
	}),
);
