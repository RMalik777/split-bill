import type { Person } from "#/lib/types/person";

export type Item = {
	id: string;
	billId: string;
	name: string;
	amount: number;
	price: number;
	person?: Person[];
};
