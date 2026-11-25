import { eq, useLiveQuery } from "@tanstack/react-db";
import { Link, createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { ArrowLeftIcon, PencilIcon, TrashIcon } from "lucide-react";
import { useState } from "react";

import { AddItemDialog } from "#/lib/components/dialog/add-item";
import { ConfirmDeleteDialog } from "#/lib/components/dialog/confirm-delete";
import { RenameBillDialog } from "#/lib/components/dialog/rename-bill";
import { Button, buttonVariants } from "#/lib/components/ui/button";
import { deleteBill } from "#/lib/function/bill";
import { formatRupiah } from "#/lib/function/format";
import { billCollection, itemCollection } from "#/lib/server/storage/table";

import { columns } from "./-components/table/column";
import { DataTable } from "./-components/table/data-table";

export const Route = createFileRoute("/(app)/bill/$billId")({
	ssr: false,
	loader: async ({ params }) => {
		await Promise.all([billCollection.preload(), itemCollection.preload()]);
		if (!billCollection.has(params.billId)) throw notFound();
	},
	component: BillPage,
	notFoundComponent: BillNotFound,
});

function BillPage() {
	const { billId } = Route.useParams();
	const navigate = useNavigate();

	const [deleteOpen, setDeleteOpen] = useState(false);
	const [renameOpen, setRenameOpen] = useState(false);

	const { data: bills } = useLiveQuery({
		query: (q) => q.from({ bill: billCollection }).where(({ bill }) => eq(bill.id, billId)),
	});
	const { data: items } = useLiveQuery({
		query: (q) => q.from({ item: itemCollection }).where(({ item }) => eq(item.billId, billId)),
	});

	const bill = bills.at(0);
	const total = items.reduce((sum, item) => sum + item.price * item.amount, 0);

	return (
		<div className="flex flex-col gap-4 p-8">
			<div className="flex items-start justify-between gap-4">
				<div className="flex flex-col gap-1">
					<div className="flex items-center gap-1">
						<h1 className="text-2xl font-semibold">{bill?.name ?? "Bill"}</h1>
						<Button
							variant="ghost"
							size="icon-sm"
							disabled={!bill}
							onClick={() => setRenameOpen(true)}
						>
							<PencilIcon />
							<span className="sr-only">Rename bill</span>
						</Button>
					</div>
					<p className="text-muted-foreground">
						{items.length} {items.length === 1 ? "item" : "items"} · {formatRupiah(total)}
					</p>
				</div>
				<Button variant="destructive" onClick={() => setDeleteOpen(true)}>
					<TrashIcon data-icon="inline-start" />
					Delete bill
				</Button>
			</div>
			{bill && <RenameBillDialog open={renameOpen} onOpenChange={setRenameOpen} bill={bill} />}
			<ConfirmDeleteDialog
				open={deleteOpen}
				onOpenChange={setDeleteOpen}
				title={`Delete "${bill?.name ?? "this bill"}"?`}
				description="The bill and all its items will be removed. This action cannot be undone."
				onConfirm={async () => {
					await navigate({ to: "/history" });
					deleteBill(billId);
				}}
			/>
			<DataTable
				columns={columns}
				data={items}
				getRowId={(item) => item.id}
				onDeleteRows={(rows) => itemCollection.delete(rows.map((item) => item.id))}
				addAction={<AddItemDialog billId={billId} />}
			/>
		</div>
	);
}

function BillNotFound() {
	return (
		<div className="flex flex-col items-start gap-4 p-8">
			<p className="text-muted-foreground">This bill does not exist.</p>
			<Link to="/history" className={buttonVariants({ variant: "outline" })}>
				<ArrowLeftIcon data-icon="inline-start" />
				Back to history
			</Link>
		</div>
	);
}
