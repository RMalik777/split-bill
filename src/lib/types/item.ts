export type Item = {
	id: string;
	billId: string;
	name: string;
	amount: number;
	price: number;
	/**
	 * Who pays for each unit of the item: `assignments[i]` holds the IDs of the
	 * people who split unit `i` equally. Resolve names from personCollection.
	 * Missing or short arrays mean the remaining units are unassigned.
	 */
	assignments?: string[][];
};
