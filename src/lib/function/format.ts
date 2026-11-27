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

const percentNumber = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });
/** 10 becomes "10%", 2.5 becomes "2,5%". */
export function formatPercent(value: number): string {
	return `${percentNumber.format(value)}%`;
}
/** Text for a percent input: digits with one decimal comma, as typed. */
export function cleanPercentInput(text: string): string {
	const [whole = "", ...rest] = text.replace(/[^\d.,]/g, "").split(/[.,]/);
	return rest.length ? `${whole},${rest.join("").slice(0, 2)}` : whole;
}
export function parsePercentInput(text: string): number {
	return text === "" ? Number.NaN : Number(text.replace(",", "."));
}
