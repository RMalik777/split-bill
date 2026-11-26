import { createColumnHelper } from "@tanstack/react-table";
import {
	ChevronRightIcon,
	MoreHorizontalIcon,
	PencilIcon,
	TrashIcon,
	UserPenIcon,
} from "lucide-react";
import { useState } from "react";

import { ConfirmDeleteDialog } from "#/lib/components/dialog/confirm-delete";
import { ItemFormDialog } from "#/lib/components/dialog/item-form";
import type { DataTableFeatures } from "#/lib/components/table/data-table-features";
import { DataTableColumnHeader } from "#/lib/components/table/sortable-header";
import { Button } from "#/lib/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "#/lib/components/ui/dropdown-menu";

import { AssignPeopleDialog } from "#/lib/components/dialog/assign-people";
import { getAssignments, getItemPeople } from "#/lib/function/split";
import { itemCollection } from "#/lib/server/storage/table";
import type { Item } from "#/lib/types/item";
import { cn } from "#/lib/utils";

import { useBillPeople } from "../bill-people";

const columnHelper = createColumnHelper<DataTableFeatures, Item>();

export const columns = columnHelper.columns([
	columnHelper.accessor("name", {
		header: ({ column }) => (
			// `pl-7` matches the expand button plus gap in the cells below.
			<DataTableColumnHeader column={column} title="Name" className="pl-7" />
		),
		cell: ({ row, getValue }) => (
			<div className="flex items-center gap-1">
				{row.getCanExpand() ? (
					<Button
						variant="ghost"
						size="icon-xs"
						aria-expanded={row.getIsExpanded()}
						aria-label={`${row.getIsExpanded() ? "Hide" : "Show"} units of ${getValue()}`}
						onClick={() => row.toggleExpanded()}
					>
						<ChevronRightIcon
							className={cn("transition-transform", row.getIsExpanded() && "rotate-90")}
						/>
					</Button>
				) : (
					// Keeps names aligned with rows that have the expand button.
					<span aria-hidden className="size-6 shrink-0" />
				)}
				<span>{getValue()}</span>
			</div>
		),
	}),
	columnHelper.accessor("amount", {
		header: ({ column }) => <DataTableColumnHeader column={column} title="Amount" align="right" />,
		cell: ({ getValue }) => {
			const amount = getValue();
			const formatted = new Intl.NumberFormat("en-ID", {
				style: "decimal",
			}).format(amount);

			return <div className="text-right font-medium">{formatted}</div>;
		},
	}),
	columnHelper.accessor("price", {
		header: ({ column }) => <DataTableColumnHeader column={column} title="Price" align="right" />,
		cell: ({ getValue }) => {
			const amount = getValue();
			const formatted = new Intl.NumberFormat("id-ID", {
				style: "currency",
				currency: "IDR",
			}).format(amount);

			return <div className="text-right font-medium">{formatted}</div>;
		},
	}),
	columnHelper.accessor((row) => row.price * row.amount, {
		id: "total",
		header: ({ column }) => <DataTableColumnHeader column={column} title="Total" align="right" />,
		cell: ({ getValue }) => {
			const total = getValue();
			const formatted = new Intl.NumberFormat("id-ID", {
				style: "currency",
				currency: "IDR",
				maximumFractionDigits: 0,
			}).format(total);

			return <div className="text-right font-medium">{formatted}</div>;
		},
	}),
	columnHelper.display({
		id: "people",
		header: "People",
		cell: ({ row }) => <AssignCell item={row.original} />,
		enableSorting: false,
	}),
	columnHelper.display({
		id: "actions",
		cell: ({ row }) => <RowActions item={row.original} />,
		enableSorting: false,
		enableHiding: false,
	}),
]);

/** Shows who pays for the item; clicking it opens the assign dialog. */
function AssignCell({ item }: Readonly<{ item: Item }>) {
	const [open, setOpen] = useState(false);
	const people = useBillPeople();
	const assigned = new Set(getItemPeople(item));
	const names = people.filter((person) => assigned.has(person.id)).map((person) => person.name);
	const assignedUnits = getAssignments(item).filter((unit) => unit.length).length;

	return (
		<>
			<Button
				variant="ghost"
				size="sm"
				// `-ml-2.5` cancels the button padding so the text lines up with the header.
				className="-ml-2.5 w-56 max-w-full justify-start text-sm font-normal"
				aria-label={`Assign people to ${item.name}`}
				onClick={() => setOpen(true)}
			>
				<span className={cn("truncate", !names.length && "text-muted-foreground")}>
					{names.length ? names.join(", ") : "Assign"}
				</span>
				{item.amount > 1 && (
					<span className="ml-auto text-xs text-muted-foreground tabular-nums">
						{assignedUnits}/{item.amount}
					</span>
				)}
				<UserPenIcon className={cn("text-muted-foreground", item.amount === 1 && "ml-auto")} />
			</Button>
			<AssignPeopleDialog open={open} onOpenChange={setOpen} item={item} people={people} />
		</>
	);
}

function RowActions({ item }: { item: Item }) {
	const [editOpen, setEditOpen] = useState(false);
	const [deleteOpen, setDeleteOpen] = useState(false);

	return (
		<div className="text-center">
			<DropdownMenu>
				<DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
					<span className="sr-only">Open menu</span>
					<MoreHorizontalIcon />
				</DropdownMenuTrigger>
				<DropdownMenuContent align="end" className="w-fit">
					<DropdownMenuGroup>
						<DropdownMenuLabel>Actions</DropdownMenuLabel>
						<DropdownMenuItem onClick={() => setEditOpen(true)}>
							<PencilIcon />
							Edit
						</DropdownMenuItem>
					</DropdownMenuGroup>
					<DropdownMenuSeparator />
					<DropdownMenuGroup>
						<DropdownMenuItem variant="destructive" onClick={() => setDeleteOpen(true)}>
							<TrashIcon />
							Delete
						</DropdownMenuItem>
					</DropdownMenuGroup>
				</DropdownMenuContent>
			</DropdownMenu>
			<ItemFormDialog open={editOpen} onOpenChange={setEditOpen} item={item} billId={item.billId} />
			<ConfirmDeleteDialog
				open={deleteOpen}
				onOpenChange={setDeleteOpen}
				title={`Delete "${item.name}"?`}
				description="This item will be removed from the bill. This action cannot be undone."
				onConfirm={() => itemCollection.delete(item.id)}
			/>
		</div>
	);
}
