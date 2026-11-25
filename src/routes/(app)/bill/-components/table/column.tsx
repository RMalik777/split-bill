import { createColumnHelper } from "@tanstack/react-table";
import { CopyIcon, MoreHorizontalIcon, PencilIcon, TrashIcon } from "lucide-react";
import { useState } from "react";

import { ConfirmDeleteDialog } from "#/lib/components/dialog/confirm-delete";
import { ItemFormDialog } from "#/lib/components/dialog/item-form";
import type { DataTableFeatures } from "#/lib/components/table/data-table-features";
import { DataTableColumnHeader } from "#/lib/components/table/sortable-header";
import { Button } from "#/lib/components/ui/button";
import { Checkbox } from "#/lib/components/ui/checkbox";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "#/lib/components/ui/dropdown-menu";

import { itemCollection } from "#/lib/server/storage/table";
import type { Item } from "#/lib/types/item";

const columnHelper = createColumnHelper<DataTableFeatures, Item>();

export const columns = columnHelper.columns([
	columnHelper.display({
		id: "select",
		header: ({ table }) => (
			<Checkbox
				checked={table.getIsAllPageRowsSelected()}
				indeterminate={table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()}
				onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
				aria-label="Select all"
			/>
		),
		cell: ({ row }) => (
			<Checkbox
				checked={row.getIsSelected()}
				onCheckedChange={(value) => row.toggleSelected(!!value)}
				aria-label="Select row"
			/>
		),
		enableSorting: false,
		enableHiding: false,
	}),
	columnHelper.accessor("name", {
		header: ({ column }) => <DataTableColumnHeader column={column} title="Name" />,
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
		id: "actions",
		cell: ({ row }) => <RowActions item={row.original} />,
		enableSorting: false,
		enableHiding: false,
	}),
]);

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
						<DropdownMenuItem onClick={() => navigator.clipboard.writeText(item.id)}>
							<CopyIcon />
							Copy item ID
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
