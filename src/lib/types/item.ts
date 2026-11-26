export type Item = {
	id: string;
	billId: string;
	name: string;
	amount: number;
	price: number;
	/** IDs of the people who share this item. Resolve names from personCollection. */
	personIds?: string[];
};
