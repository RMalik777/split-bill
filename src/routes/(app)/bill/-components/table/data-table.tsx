import type {
	ColumnDef,
	ColumnFiltersState,
	ColumnVisibilityState,
	ExpandedState,
	RowData,
	SortingState,
} from "@tanstack/react-table";
import { useTable } from "@tanstack/react-table";
import type { ReactNode } from "react";
import { Fragment, useState } from "react";

import { Input } from "#/lib/components/ui/input";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/lib/components/ui/table";

import type { DataTableFeatures } from "#/lib/components/table/data-table-features";
import { features } from "#/lib/components/table/data-table-features";

interface DataTableProps<TData extends RowData> {
	columns: ColumnDef<DataTableFeatures, TData>[];
	data: TData[];
	getRowId?: (row: TData) => string;
	addAction?: ReactNode;
	/** Which rows can open a detail panel. Toggle it from a cell with `row.toggleExpanded()`. */
	getRowCanExpand?: (row: TData) => boolean;
	/**
	 * Extra `<TableRow>`s shown under an expanded row. `columnIds` lists the
	 * visible columns in order, so the extra rows can line up with them.
	 */
	renderExpanded?: (row: TData, columnIds: string[]) => ReactNode;
}

const defaultVisibility = {
	id: false,
};

export function DataTable<TData extends RowData>({
	columns,
	data,
	getRowId,
	addAction,
	getRowCanExpand,
	renderExpanded,
}: DataTableProps<TData>) {
	const [sorting, setSorting] = useState<SortingState>([]);
	const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
	const [columnVisibility, setColumnVisibility] =
		useState<ColumnVisibilityState>(defaultVisibility);
	const [expanded, setExpanded] = useState<ExpandedState>({});

	const table = useTable({
		features,
		data,
		columns,
		getRowId,
		onSortingChange: setSorting,
		onColumnFiltersChange: setColumnFilters,
		onColumnVisibilityChange: setColumnVisibility,
		getRowCanExpand: (row) => getRowCanExpand?.(row.original) ?? false,
		onExpandedChange: setExpanded,
		// Rows are keyed by getRowId, so edits inside a detail panel must not close it.
		autoResetExpanded: false,
		state: {
			sorting,
			columnFilters,
			columnVisibility,
			expanded,
		},
	});

	const filteredCount = table.getFilteredRowModel().rows.length;
	const totalCount = table.getCoreRowModel().rows.length;

	return (
		<div className="flex flex-col gap-2">
			<div className="flex items-center gap-2 py-2">
				<Input
					placeholder="Filter name..."
					value={(table.getColumn("name")?.getFilterValue() as string) ?? ""}
					onChange={(event) => table.getColumn("name")?.setFilterValue(event.target.value)}
					className="max-w-sm"
				/>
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
											className={header.column.id === "actions" ? "w-9" : undefined}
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
								<Fragment key={row.id}>
									<TableRow>
										{row.getVisibleCells().map((cell) => (
											<TableCell key={cell.id}>
												<table.FlexRender cell={cell} />
											</TableCell>
										))}
									</TableRow>
									{renderExpanded &&
										row.getIsExpanded() &&
										renderExpanded(
											row.original,
											row.getVisibleCells().map((cell) => cell.column.id),
										)}
								</Fragment>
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
			<div className="px-2 text-sm text-muted-foreground">
				{filteredCount === totalCount
					? `${totalCount} ${totalCount === 1 ? "row" : "rows"}`
					: `Showing ${filteredCount} of ${totalCount} rows`}
			</div>
		</div>
	);
}
