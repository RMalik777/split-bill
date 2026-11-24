import type { Column, RowData } from "@tanstack/react-table";
import { cn } from "cn";
import { ArrowDown, ArrowUp, ChevronsUpDown, EyeOff } from "lucide-react";

import { Button } from "#/lib/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
	DropdownMenuGroup,
} from "#/lib/components/ui/dropdown-menu";

import type { DataTableFeatures } from "./data-table-features";

interface DataTableColumnHeaderProps<
	TData extends RowData,
	TValue,
> extends React.HTMLAttributes<HTMLDivElement> {
	column: Column<DataTableFeatures, TData, TValue>;
	title: string;
	align?: "left" | "right";
}

export function DataTableColumnHeader<TData extends RowData, TValue>({
	column,
	title,
	className,
	align = "left",
}: DataTableColumnHeaderProps<TData, TValue>) {
	if (!column.getCanSort()) {
		return <div className={cn(align === "right" && "text-right", className)}>{title}</div>;
	}

	return (
		<div className={cn("flex", align === "right" && "justify-end", className)}>
			<DropdownMenu>
				<DropdownMenuTrigger
					render={
						<Button
							variant="ghost"
							size="sm"
							className={cn(
								align === "right" && "-mr-3",
								align === "left" && "-ml-3",
								"h-8 data-[popup-open]:bg-accent",
							)}
						>
							<span>{title}</span>
							{column.getIsSorted() === "desc" ? (
								<ArrowDown />
							) : column.getIsSorted() === "asc" ? (
								<ArrowUp />
							) : (
								<ChevronsUpDown />
							)}
						</Button>
					}
				/>
				<DropdownMenuContent align={align === "right" ? "end" : "start"}>
					{" "}
					<DropdownMenuGroup>
						<DropdownMenuItem onClick={() => column.toggleSorting(false)}>
							<ArrowUp />
							Asc
						</DropdownMenuItem>
						<DropdownMenuItem onClick={() => column.toggleSorting(true)}>
							<ArrowDown />
							Desc
						</DropdownMenuItem>
						<DropdownMenuSeparator />
						<DropdownMenuItem onClick={() => column.toggleVisibility(false)}>
							<EyeOff />
							Hide
						</DropdownMenuItem>
					</DropdownMenuGroup>
				</DropdownMenuContent>
			</DropdownMenu>
		</div>
	);
}
