import { createColumnHelper } from "@tanstack/react-table";
import { MoreHorizontalIcon, PencilIcon, ReceiptTextIcon, TrashIcon } from "lucide-react";
import { useState } from "react";

import { ConfirmDeleteDialog } from "#/lib/components/dialog/confirm-delete";
import { PersonFormDialog } from "#/lib/components/dialog/person-form";
import { PersonItemsDialog } from "#/lib/components/dialog/person-items";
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

import { formatRupiah } from "#/lib/function/format";
import { deletePeople } from "#/lib/function/person";
import type { Person } from "#/lib/types/person";

import { useBillItems } from "../bill-people";

/** A person with the total of their assigned item shares. */
export type PersonRow = Person & { share: number };

const columnHelper = createColumnHelper<DataTableFeatures, PersonRow>();

export const personColumns = columnHelper.columns([
	columnHelper.accessor("name", {
		header: ({ column }) => <DataTableColumnHeader column={column} title="Name" />,
		cell: ({ row }) => <NameCell person={row.original} />,
	}),
	columnHelper.accessor("share", {
		header: ({ column }) => <DataTableColumnHeader column={column} title="Share" align="right" />,
		cell: ({ getValue }) => (
			<div className="text-right font-medium">{formatRupiah(getValue())}</div>
		),
	}),
	columnHelper.display({
		id: "actions",
		cell: ({ row }) => <RowActions person={row.original} />,
		enableSorting: false,
		enableHiding: false,
	}),
]);

/** The person's name; clicking it shows what they pay for. */
function NameCell({ person }: Readonly<{ person: Person }>) {
	const [open, setOpen] = useState(false);
	const items = useBillItems();

	return (
		<>
			<Button
				variant="ghost"
				size="sm"
				// `-ml-2.5` cancels the button padding so the name lines up with the header.
				className="-ml-2.5 text-sm font-normal"
				onClick={() => setOpen(true)}
			>
				{person.name}
			</Button>
			<PersonItemsDialog open={open} onOpenChange={setOpen} person={person} items={items} />
		</>
	);
}

function RowActions({ person }: { person: Person }) {
	const [itemsOpen, setItemsOpen] = useState(false);
	const [editOpen, setEditOpen] = useState(false);
	const [deleteOpen, setDeleteOpen] = useState(false);
	const items = useBillItems();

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
						<DropdownMenuItem onClick={() => setItemsOpen(true)}>
							<ReceiptTextIcon />
							View items
						</DropdownMenuItem>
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
			<PersonItemsDialog
				open={itemsOpen}
				onOpenChange={setItemsOpen}
				person={person}
				items={items}
			/>
			<PersonFormDialog
				open={editOpen}
				onOpenChange={setEditOpen}
				person={person}
				billId={person.billId}
			/>
			<ConfirmDeleteDialog
				open={deleteOpen}
				onOpenChange={setDeleteOpen}
				title={`Delete "${person.name}"?`}
				description="This person will be removed from the bill and its items. This action cannot be undone."
				onConfirm={() => deletePeople([person.id])}
			/>
		</div>
	);
}
