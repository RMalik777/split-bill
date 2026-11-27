/** An extra on some units of an item, such as extra sugar on one of two drinks. */
export type AddOn = {
	id: string;
	name: string;
	/** Price per unit that has the add-on. */
	price: number;
	/** Indexes of the units that have the add-on. */
	units: number[];
};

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
	/** Extras on some units. A unit's people pay for its add-ons too. */
	addOns?: AddOn[];
};
