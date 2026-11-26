import type {
	ColumnDef,
	ColumnFiltersState,
	ColumnVisibilityState,
	RowData,
	SortingState,
} from "@tanstack/react-table";
import { useTable } from "@tanstack/react-table";
import { TrashIcon } from "lucide-react";
import type { ReactNode } from "react";
import { useState } from "react";

import { Button } from "#/lib/components/ui/button";
import { Input } from "#/lib/components/ui/input";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/lib/components/ui/table";

import { ConfirmDeleteDialog } from "#/lib/components/dialog/confirm-delete";
import { DataTableViewOptions } from "#/lib/components/table/column-toggle";
import type { DataTableFeatures } from "#/lib/components/table/data-table-features";
import { features } from "#/lib/components/table/data-table-features";

interface DataTableProps<TData extends RowData> {
	columns: ColumnDef<DataTableFeatures, TData>[];
	data: TData[];
	getRowId?: (row: TData) => string;
	onDeleteRows?: (rows: TData[]) => void;
	addAction?: ReactNode;
}

const defaultVisibility = {
	id: false,
};

export function DataTable<TData extends RowData>({
	columns,
	data,
	getRowId,
	onDeleteRows,
	addAction,
}: DataTableProps<TData>) {
	const [sorting, setSorting] = useState<SortingState>([]);
	const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
	const [columnVisibility, setColumnVisibility] =
		useState<ColumnVisibilityState>(defaultVisibility);
	const [rowSelection, setRowSelection] = useState({});
	const [confirmOpen, setConfirmOpen] = useState(false);

	const table = useTable({
		features,
		data,
		columns,
		getRowId,
		onSortingChange: setSorting,
		onColumnFiltersChange: setColumnFilters,
		onColumnVisibilityChange: setColumnVisibility,
		onRowSelectionChange: setRowSelection,
		state: {
			sorting,
			columnFilters,
			columnVisibility,
			rowSelection,
		},
	});

	const selectedRows = table.getSelectedRowModel().rows;

	return (
		<div className="flex flex-col gap-2">
			<div className="flex items-center gap-2 py-2">
				<Input
					placeholder="Filter name..."
					value={(table.getColumn("name")?.getFilterValue() as string) ?? ""}
					onChange={(event) => table.getColumn("name")?.setFilterValue(event.target.value)}
					className="max-w-sm"
				/>
				<DataTableViewOptions table={table} />
				{onDeleteRows && (
					<Button
						variant="destructive"
						disabled={!selectedRows.length}
						onClick={() => setConfirmOpen(true)}
					>
						<TrashIcon data-icon="inline-start" />
						Delete{selectedRows.length ? ` (${selectedRows.length})` : ""}
					</Button>
				)}
				{onDeleteRows && (
					<ConfirmDeleteDialog
						open={confirmOpen}
						onOpenChange={setConfirmOpen}
						title={`Delete ${selectedRows.length} ${selectedRows.length === 1 ? "row" : "rows"}?`}
						description="The selected rows will be removed. This action cannot be undone."
						onConfirm={() => {
							onDeleteRows(selectedRows.map((row) => row.original));
							table.resetRowSelection();
						}}
					/>
				)}
			</div>
			<div className="overflow-hidden rounded-md border">
				<Table>
					<TableHeader>
						{table.getHeaderGroups().map((headerGroup) => (
							<TableRow key={headerGroup.id}>
								{headerGroup.headers.map((header) => {
									return (
										<TableHead
											key={header.id}
											className={
												header.column.id === "select" || header.column.id === "actions"
													? "w-9"
													: undefined
											}
										>
											{header.isPlaceholder ? null : <table.FlexRender header={header} />}
										</TableHead>
									);
								})}
							</TableRow>
						))}
					</TableHeader>
					<TableBody>
						{table.getRowModel().rows?.length ? (
							table.getRowModel().rows.map((row) => (
								<TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
									{row.getVisibleCells().map((cell) => (
										<TableCell key={cell.id}>
											<table.FlexRender cell={cell} />
										</TableCell>
									))}
								</TableRow>
							))
						) : (
							<TableRow>
								<TableCell colSpan={columns.length} className="h-24 text-center">
									No results.
								</TableCell>
							</TableRow>
						)}
						{addAction && (
							<TableRow>
								<TableCell colSpan={columns.length} className="text-center">
									{addAction}
								</TableCell>
							</TableRow>
						)}
					</TableBody>
				</Table>
			</div>
			<div className="flex-1 text-sm text-muted-foreground">
				{table.getFilteredSelectedRowModel().rows.length} of{" "}
				{table.getFilteredRowModel().rows.length} row(s) selected.
			</div>
		</div>
	);
}
