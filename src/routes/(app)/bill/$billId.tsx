import { eq, useLiveQuery } from "@tanstack/react-db";
import { Link, createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { ArrowLeftIcon, PencilIcon, TrashIcon } from "lucide-react";
import { useState } from "react";

import { AddChargeDialog } from "#/lib/components/dialog/add-charge";
import { AddItemDialog } from "#/lib/components/dialog/add-item";
import { AddPersonDialog } from "#/lib/components/dialog/add-person";
import { ConfirmDeleteDialog } from "#/lib/components/dialog/confirm-delete";
import { RenameBillDialog } from "#/lib/components/dialog/rename-bill";
import { Button, buttonVariants } from "#/lib/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/lib/components/ui/tabs";
import { deleteBill } from "#/lib/function/bill";
import { formatRupiah } from "#/lib/function/format";
import { computeBillShares, getSubtotal } from "#/lib/function/split";
import { useMediaQuery } from "#/lib/hooks/use-media-query";
import {
	billCollection,
	chargeCollection,
	itemCollection,
	personCollection,
} from "#/lib/server/storage/table";

import { ChargeList } from "./-components/charge-list";
import { ItemList } from "./-components/item-list";
import { PersonList } from "./-components/person-list";

export const Route = createFileRoute("/(app)/bill/$billId")({
	ssr: false,
	loader: async ({ params }) => {
		await Promise.all([
			billCollection.preload(),
			itemCollection.preload(),
			personCollection.preload(),
			chargeCollection.preload(),
		]);
		if (!billCollection.has(params.billId)) throw notFound();
	},
	component: BillPage,
	notFoundComponent: BillNotFound,
});

function BillPage() {
	const { billId } = Route.useParams();
	const navigate = useNavigate();
	const isWide = useMediaQuery("(min-width: 80rem)");

	const [deleteOpen, setDeleteOpen] = useState(false);
	const [renameOpen, setRenameOpen] = useState(false);

	const { data: bills } = useLiveQuery({
		query: (q) => q.from({ bill: billCollection }).where(({ bill }) => eq(bill.id, billId)),
	});
	const { data: items } = useLiveQuery({
		query: (q) => q.from({ item: itemCollection }).where(({ item }) => eq(item.billId, billId)),
	});
	const { data: people } = useLiveQuery({
		query: (q) =>
			q.from({ person: personCollection }).where(({ person }) => eq(person.billId, billId)),
	});
	const { data: charges } = useLiveQuery({
		query: (q) =>
			q.from({ charge: chargeCollection }).where(({ charge }) => eq(charge.billId, billId)),
	});

	const bill = bills.at(0);
	const subtotal = getSubtotal(items);
	const { unassigned, total } = computeBillShares(
		items,
		charges,
		people.map((person) => person.id),
	);
	const itemsSection = (
		<div className="flex min-w-0 flex-col gap-6">
			<section className="flex flex-col gap-2">
				<div className="flex items-center justify-between gap-4">
					<h2 className="text-lg font-semibold">Items</h2>
					<AddItemDialog billId={billId} />
				</div>
				<ItemList items={items} people={people} />
			</section>
			{/* Below the items, where tax and service sit on a receipt. */}
			<section className="flex flex-col gap-2">
				<div className="flex items-center justify-between gap-4">
					<div className="flex items-baseline gap-2">
						<h2 className="text-lg font-semibold">Charges</h2>
						{charges.length > 0 && (
							<p className="text-sm text-muted-foreground">{formatRupiah(total - subtotal)}</p>
						)}
					</div>
					<AddChargeDialog billId={billId} />
				</div>
				<ChargeList charges={charges} items={items} people={people} />
			</section>
		</div>
	);
	const peopleSection = (
		<section className="flex min-w-0 flex-col gap-2">
			<div className="flex items-center justify-between gap-4">
				<div className="flex items-baseline gap-2">
					<h2 className="text-lg font-semibold">People</h2>
					{unassigned > 0 && (
						<p className="text-sm text-muted-foreground">{formatRupiah(unassigned)} unassigned</p>
					)}
				</div>
				<AddPersonDialog billId={billId} />
			</div>
			<PersonList people={people} items={items} charges={charges} />
		</section>
	);

	return (
		<div className="flex flex-col gap-4 p-4 sm:p-8">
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
						{items.length} {items.length === 1 ? "item" : "items"} · {people.length}{" "}
						{people.length === 1 ? "person" : "people"} · {formatRupiah(total)}
					</p>
				</div>
				<Button variant="destructive" onClick={() => setDeleteOpen(true)}>
					<TrashIcon data-icon="inline-start" />
					<span className="sr-only sm:not-sr-only">Delete bill</span>
				</Button>
			</div>
			{bill && <RenameBillDialog open={renameOpen} onOpenChange={setRenameOpen} bill={bill} />}
			<ConfirmDeleteDialog
				open={deleteOpen}
				onOpenChange={setDeleteOpen}
				title={`Delete "${bill?.name ?? "this bill"}"?`}
				description="The bill and all its items and people will be removed. This action cannot be undone."
				onConfirm={async () => {
					await navigate({ to: "/history" });
					deleteBill(billId);
				}}
			/>
			{isWide ? (
				<div className="grid grid-cols-[2fr_1fr] items-start gap-6">
					{itemsSection}
					{peopleSection}
				</div>
			) : (
				<Tabs defaultValue="items">
					<TabsList className="w-full">
						<TabsTrigger value="items">Items</TabsTrigger>
						<TabsTrigger value="people">People</TabsTrigger>
					</TabsList>
					<TabsContent value="items">{itemsSection}</TabsContent>
					<TabsContent value="people">{peopleSection}</TabsContent>
				</Tabs>
			)}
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
