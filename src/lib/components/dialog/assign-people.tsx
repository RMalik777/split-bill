import { UsersIcon, XIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "#/lib/components/ui/button";
import { Checkbox } from "#/lib/components/ui/checkbox";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/lib/components/ui/dialog";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/lib/components/ui/empty";
import { Field, FieldGroup, FieldLabel } from "#/lib/components/ui/field";
import { Separator } from "#/lib/components/ui/separator";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/lib/components/ui/table";
import { formatRupiah } from "#/lib/function/format";
import { computeShares, getAssignments, saveAssignments } from "#/lib/function/split";

import type { Item } from "#/lib/types/item";
import type { Person } from "#/lib/types/person";

interface AssignPeopleDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	item: Item;
	/** People of the item's bill, in display order. */
	people: Person[];
}

export function AssignPeopleDialog({
	open,
	onOpenChange,
	item,
	people,
}: Readonly<AssignPeopleDialogProps>) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className={item.amount > 1 ? "sm:max-w-2xl" : undefined}>
				<DialogHeader>
					<DialogTitle>Assign people</DialogTitle>
					<DialogDescription>
						{item.name} · {item.amount} × {formatRupiah(item.price)}
					</DialogDescription>
				</DialogHeader>
				{/* Mounted only while open, so the draft resets on every open. */}
				<AssignForm item={item} people={people} onDone={() => onOpenChange(false)} />
			</DialogContent>
		</Dialog>
	);
}

function AssignForm({
	item,
	people,
	onDone,
}: Readonly<{ item: Item; people: Person[]; onDone: () => void }>) {
	const [draft, setDraft] = useState(() => getAssignments(item));

	if (!people.length) {
		return (
			<Empty>
				<EmptyHeader>
					<EmptyMedia variant="icon">
						<UsersIcon />
					</EmptyMedia>
					<EmptyTitle>No people yet</EmptyTitle>
					<EmptyDescription>Add people to the bill before assigning items.</EmptyDescription>
				</EmptyHeader>
			</Empty>
		);
	}

	const order = people.map((person) => person.id);
	// Keep the bill's people order so saved lists are stable.
	const toggle = (unitIndex: number, personId: string, checked: boolean) => {
		setDraft((current) =>
			current.map((unit, index) =>
				index === unitIndex
					? order.filter((id) => (id === personId ? checked : unit.includes(id)))
					: unit,
			),
		);
	};
	const toggleEveryUnit = (personId: string, checked: boolean) => {
		setDraft((current) =>
			current.map((unit) => order.filter((id) => (id === personId ? checked : unit.includes(id)))),
		);
	};

	const { shares, unassigned } = computeShares([{ ...item, assignments: draft }]);

	return (
		<form
			onSubmit={(event) => {
				event.preventDefault();
				saveAssignments(item.id, draft);
				onDone();
			}}
			className="flex min-w-0 flex-col gap-4"
		>
			<div className="flex gap-2">
				<Button
					type="button"
					variant="outline"
					size="sm"
					onClick={() => setDraft((current) => current.map(() => [...order]))}
				>
					<UsersIcon data-icon="inline-start" />
					Everyone
				</Button>
				<Button
					type="button"
					variant="outline"
					size="sm"
					disabled={draft.every((unit) => !unit.length)}
					onClick={() => setDraft((current) => current.map(() => []))}
				>
					<XIcon data-icon="inline-start" />
					Clear
				</Button>
			</div>

			{item.amount === 1 ? (
				<SingleUnitList
					people={people}
					selected={draft[0] ?? []}
					price={item.price}
					onToggle={(personId, checked) => toggle(0, personId, checked)}
				/>
			) : (
				<UnitGrid
					item={item}
					people={people}
					draft={draft}
					onToggle={toggle}
					onToggleEveryUnit={toggleEveryUnit}
				/>
			)}

			{/* Single-unit items already show each share next to the name. */}
			{item.amount > 1 && (
				<>
					<Separator />
					<div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
						{people
							.filter((person) => shares.has(person.id))
							.map((person) => (
								<span key={person.id}>
									{person.name}{" "}
									<span className="font-medium tabular-nums">
										{formatRupiah(shares.get(person.id) ?? 0)}
									</span>
								</span>
							))}
						{unassigned > 0 && (
							<span className="text-muted-foreground">
								Unassigned <span className="tabular-nums">{formatRupiah(unassigned)}</span>
							</span>
						)}
					</div>
				</>
			)}

			<DialogFooter>
				<DialogClose render={<Button type="button" variant="outline" />}>Cancel</DialogClose>
				<Button type="submit">Save</Button>
			</DialogFooter>
		</form>
	);
}

function SingleUnitList({
	people,
	selected,
	price,
	onToggle,
}: Readonly<{
	people: Person[];
	selected: string[];
	price: number;
	onToggle: (personId: string, checked: boolean) => void;
}>) {
	return (
		<FieldGroup className="gap-3">
			{people.map((person) => {
				const checked = selected.includes(person.id);
				const id = `assign-${person.id}`;
				return (
					<Field key={person.id} orientation="horizontal">
						<Checkbox
							id={id}
							checked={checked}
							onCheckedChange={(value) => onToggle(person.id, value)}
						/>
						<FieldLabel htmlFor={id} className="font-normal">
							{person.name}
						</FieldLabel>
						{checked && (
							<span className="text-sm text-muted-foreground tabular-nums">
								{formatRupiah(price / selected.length)}
							</span>
						)}
					</Field>
				);
			})}
		</FieldGroup>
	);
}

function UnitGrid({
	item,
	people,
	draft,
	onToggle,
	onToggleEveryUnit,
}: Readonly<{
	item: Item;
	people: Person[];
	draft: string[][];
	onToggle: (unitIndex: number, personId: string, checked: boolean) => void;
	onToggleEveryUnit: (personId: string, checked: boolean) => void;
}>) {
	return (
		<div className="max-h-[50vh] overflow-auto rounded-md border">
			<Table>
				<TableHeader className="sticky top-0 bg-popover">
					<TableRow>
						<TableHead>Unit</TableHead>
						{people.map((person) => {
							const unitsWith = draft.filter((unit) => unit.includes(person.id)).length;
							return (
								<TableHead key={person.id} className="text-center">
									<div className="flex flex-col items-center gap-1 py-1">
										<span className="max-w-20 truncate">{person.name}</span>
										{/* Ticks or clears this person on every unit at once. */}
										<Checkbox
											checked={unitsWith === draft.length}
											indeterminate={unitsWith > 0 && unitsWith < draft.length}
											onCheckedChange={(value) => onToggleEveryUnit(person.id, value)}
											aria-label={`${person.name} on every unit`}
										/>
									</div>
								</TableHead>
							);
						})}
						<TableHead className="text-right">Each pays</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{draft.map((unit, index) => (
						// Units have no identity beyond their position.
						<TableRow key={index}>
							<TableCell className="text-muted-foreground">#{index + 1}</TableCell>
							{people.map((person) => (
								<TableCell key={person.id} className="text-center">
									<Checkbox
										className="mx-auto"
										checked={unit.includes(person.id)}
										onCheckedChange={(value) => onToggle(index, person.id, value)}
										aria-label={`${person.name}, unit ${index + 1}`}
									/>
								</TableCell>
							))}
							<TableCell className="text-right tabular-nums">
								{unit.length ? (
									formatRupiah(item.price / unit.length)
								) : (
									<span className="text-muted-foreground">Unassigned</span>
								)}
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
		</div>
	);
}
