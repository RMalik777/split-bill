const rupiahNumber = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });
export function formatRupiahInput(value: number): string {
	return Number.isNaN(value) ? "" : rupiahNumber.format(value);
}
export function parseRupiahInput(text: string): number {
	const digits = text.replace(/\D/g, "");
	return digits === "" ? Number.NaN : Number(digits);
}

const rupiahCurrency = new Intl.NumberFormat("id-ID", {
	style: "currency",
	currency: "IDR",
	maximumFractionDigits: 0,
});
export function formatRupiah(value: number): string {
	return rupiahCurrency.format(value);
}

const defaultDateFormat = new Intl.DateTimeFormat("id-ID", {
	dateStyle: "medium",
	timeStyle: "short",
});
export function formatDate(timestamp: number, options?: Intl.DateTimeFormatOptions): string {
	const formatter = options ? new Intl.DateTimeFormat("id-ID", options) : defaultDateFormat;
	return formatter.format(timestamp);
}
