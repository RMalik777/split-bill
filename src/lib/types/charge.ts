/** How a charge's value is read: a rupiah amount, or a percent of the item subtotal. */
export type ChargeKind = "fixed" | "percent";

/**
 * How a charge is shared: `equal` gives every person of the bill the same part,
 * `proportional` splits it by what each person pays for items.
 */
export type ChargeSplit = "equal" | "proportional";

/**
 * A cost on the bill that is not an item, such as tax, service or a tip, or a discount that lowers the bill.
 */
export type Charge = {
	id: string;
	billId: string;
	name: string;
	kind: ChargeKind;
	/** Rupiah when `kind` is `fixed`, percent (10 = 10%) when `kind` is `percent`. */
	value: number;
	split: ChargeSplit;
	/** Lowers the bill instead of adding to it. Missing means `false`. */
	discount?: boolean;
};
