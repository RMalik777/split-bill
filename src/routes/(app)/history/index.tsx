import { useLiveQuery } from "@tanstack/react-db";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { PencilLineIcon, ReceiptIcon, ScanLineIcon, TrashIcon } from "lucide-react";
import { useState } from "react";

import { ConfirmDeleteDialog } from "#/lib/components/dialog/confirm-delete";
import { Button, buttonVariants } from "#/lib/components/ui/button";
import {
	Card,
	CardAction,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "#/lib/components/ui/card";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/lib/components/ui/empty";
import { createBill, deleteBill } from "#/lib/function/bill";
import { formatRupiah, formatDate } from "#/lib/function/format";
import { billCollection, itemCollection } from "#/lib/server/storage/table";

import type { Bill } from "#/lib/types/bill";

export const Route = createFileRoute("/(app)/history/")({
	ssr: false,
	loader: async () => {
		await Promise.all([billCollection.preload(), itemCollection.preload()]);
	},
	component: HistoryPage,
});

function HistoryPage() {
	const navigate = useNavigate();

	const { data: bills } = useLiveQuery({
		query: (q) => q.from({ bill: billCollection }).orderBy(({ bill }) => bill.createdAt, "desc"),
	});
	const { data: items } = useLiveQuery({
		query: (q) => q.from({ item: itemCollection }),
	});

	const summary = new Map<string, { count: number; total: number }>();
	for (const item of items) {
		const entry = summary.get(item.billId) ?? { count: 0, total: 0 };
		entry.count += 1;
		entry.total += item.price * item.amount;
		summary.set(item.billId, entry);
	}

	if (!bills.length) {
		return (
			<div className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-8">
				<h1 className="text-2xl font-semibold">History</h1>
				<Empty className="border border-dashed">
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<ReceiptIcon />
						</EmptyMedia>
						<EmptyTitle>No bills yet</EmptyTitle>
						<EmptyDescription>
							Bills you create are saved here, so you can open them again later.
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent className="flex-row justify-center gap-2">
						<Link to="/" className={buttonVariants()}>
							<ScanLineIcon data-icon="inline-start" />
							Upload receipt
						</Link>
						<Button
							variant="outline"
							onClick={async () => {
								const billId = await createBill();
								void navigate({ to: "/bill/$billId", params: { billId } });
							}}
						>
							<PencilLineIcon data-icon="inline-start" />
							Input manually
						</Button>
					</EmptyContent>
				</Empty>
			</div>
		);
	}

	return (
		<div className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-8">
			<h1 className="text-2xl font-semibold">History</h1>
			{bills.map((bill) => (
				<BillCard key={bill.id} bill={bill} summary={summary.get(bill.id)} />
			))}
		</div>
	);
}

function BillCard({
	bill,
	summary = { count: 0, total: 0 },
}: Readonly<{
	bill: Bill;
	summary?: { count: number; total: number };
}>) {
	const [deleteOpen, setDeleteOpen] = useState(false);

	return (
		<>
			<Card
				size="sm"
				className="relative transition-colors hover:bg-muted/50 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring"
			>
				<CardHeader>
					<CardTitle>
						<Link
							to="/bill/$billId"
							params={{ billId: bill.id }}
							className="outline-none after:absolute after:inset-0 after:content-['']"
						>
							{bill.name}
						</Link>
					</CardTitle>
					<CardDescription>
						{summary.count} {summary.count === 1 ? "item" : "items"} · {formatRupiah(summary.total)}
					</CardDescription>
					<CardAction className="relative z-10 flex gap-1">
						<Button variant="destructive" size="icon-sm" onClick={() => setDeleteOpen(true)}>
							<TrashIcon />
							<span className="sr-only">Delete bill</span>
						</Button>
					</CardAction>
				</CardHeader>
				<CardFooter className="text-xs">{formatDate(bill.createdAt)}</CardFooter>
			</Card>
			<ConfirmDeleteDialog
				open={deleteOpen}
				onOpenChange={setDeleteOpen}
				title={`Delete "${bill.name}"?`}
				description="The bill and all its items will be removed. This action cannot be undone."
				onConfirm={() => deleteBill(bill.id)}
			/>
		</>
	);
}
