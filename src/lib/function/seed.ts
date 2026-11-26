import { faker } from "@faker-js/faker";

import { billCollection, itemCollection, personCollection } from "#/lib/server/storage/table";

import type { Item } from "#/lib/types/item";
import type { Person } from "#/lib/types/person";

const DISHES = [
	"Nasi Goreng",
	"Mie Ayam",
	"Sate Ayam",
	"Bakso",
	"Soto Betawi",
	"Rendang",
	"Gado-gado",
	"Ayam Geprek",
	"Pempek",
	"Martabak Manis",
	"Es Teh Manis",
	"Es Jeruk",
	"Kopi Susu",
	"Air Mineral",
	"Kerupuk",
	"Tahu Goreng",
	"Tempe Mendoan",
	"Pisang Goreng",
	"Nasi Putih",
	"Cumi Goreng Tepung",
	"Ikan Bakar",
	"Kangkung Belacan",
	"Jus Alpukat",
	"Teh Tarik",
];

/** Price in rupiah, rounded to the nearest 500. */
function randomPrice() {
	return faker.number.int({ min: 6, max: 160 }) * 500;
}

function randomAssignment(people: Person[]): string[] {
	// Leave some units unassigned so the "unassigned" state is testable too.
	if (faker.datatype.boolean({ probability: 0.15 })) return [];
	const count = faker.helpers.weightedArrayElement([
		{ weight: 6, value: 1 },
		{ weight: 3, value: 2 },
		{ weight: 1, value: people.length },
	]);
	return faker.helpers.arrayElements(people, count).map((person) => person.id);
}

/**
 * Adds demo bills with people and items to localStorage, for testing.
 * Some bills are large (to test pagination and long lists), one is empty.
 */
export async function seedDemoData(billCount = 6) {
	await Promise.all([
		billCollection.preload(),
		itemCollection.preload(),
		personCollection.preload(),
	]);

	for (let billIndex = 0; billIndex < billCount; billIndex++) {
		const billId = crypto.randomUUID();
		const createdAt = faker.date.recent({ days: 60 }).getTime();
		billCollection.insert({
			id: billId,
			name: `${faker.company.name()} ${faker.helpers.arrayElement(["Dinner", "Lunch", "Trip", "Night Out"])}`,
			createdAt,
		});

		// Keep the last bill empty to test empty states.
		if (billIndex === billCount - 1) continue;

		const people: Person[] = Array.from({ length: faker.number.int({ min: 2, max: 8 }) }, () => ({
			id: crypto.randomUUID(),
			billId,
			name: faker.person.firstName(),
		}));
		personCollection.insert(people);

		// The first bill is large so the tables have to paginate or scroll.
		const itemCount = billIndex === 0 ? 32 : faker.number.int({ min: 3, max: 14 });
		const items: Item[] = Array.from({ length: itemCount }, () => {
			const amount = faker.helpers.weightedArrayElement([
				{ weight: 6, value: 1 },
				{ weight: 3, value: faker.number.int({ min: 2, max: 4 }) },
				{ weight: 1, value: faker.number.int({ min: 5, max: 12 }) },
			]);
			return {
				id: crypto.randomUUID(),
				billId,
				name: faker.helpers.arrayElement(DISHES),
				amount,
				price: randomPrice(),
				assignments: Array.from({ length: amount }, () => randomAssignment(people)),
			};
		});
		itemCollection.insert(items);
	}
}
