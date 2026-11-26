import { createColumnHelper } from "@tanstack/react-table";
import { CopyIcon, MoreHorizontalIcon, PencilIcon, TrashIcon } from "lucide-react";
import { useState } from "react";

import { ConfirmDeleteDialog } from "#/lib/components/dialog/confirm-delete";
import { PersonFormDialog } from "#/lib/components/dialog/person-form";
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

import { deletePeople } from "#/lib/function/person";
import type { Person } from "#/lib/types/person";

const columnHelper = createColumnHelper<DataTableFeatures, Person>();

export const personColumns = columnHelper.columns([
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
	columnHelper.display({
		id: "actions",
		cell: ({ row }) => <RowActions person={row.original} />,
		enableSorting: false,
		enableHiding: false,
	}),
]);

function RowActions({ person }: { person: Person }) {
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
