import { useForm } from "@tanstack/react-form";

import { Button } from "#/lib/components/ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/lib/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "#/lib/components/ui/field";
import { Input } from "#/lib/components/ui/input";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupInput,
	InputGroupText,
} from "#/lib/components/ui/input-group";
import { formatRupiahInput, parseRupiahInput } from "#/lib/function/format";
import { getAssignments } from "#/lib/function/split";
import { itemFormSchema } from "#/lib/schemas/item";
import { itemCollection } from "#/lib/server/storage/table";

import type { Item } from "#/lib/types/item";

interface ItemFormDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	/** Pass an item to edit it. Omit to add a new item. */
	item?: Item;
	/** Bill that new items are added to. */
	billId: string;
}

export function ItemFormDialog({
	open,
	onOpenChange,
	item,
	billId,
}: Readonly<ItemFormDialogProps>) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>{item ? "Edit item" : "Add item"}</DialogTitle>
					<DialogDescription>
						{item ? "Change the item details." : "Add an item to the bill."}
					</DialogDescription>
				</DialogHeader>
				{/* Mounted only while open, so default values reset on every open. */}
				<ItemForm item={item} billId={billId} onDone={() => onOpenChange(false)} />
			</DialogContent>
		</Dialog>
	);
}

function ItemForm({
	item,
	billId,
	onDone,
}: Readonly<{ item?: Item; billId: string; onDone: () => void }>) {
	const form = useForm({
		defaultValues: {
			name: item?.name ?? "",
			amount: item?.amount ?? 1,
			price: item?.price ?? Number.NaN,
		},
		validators: { onSubmit: itemFormSchema },
		onSubmit: ({ value }) => {
			const values = { ...value, name: value.name.trim() };

			if (item) {
				itemCollection.update(item.id, (draft) => {
					draft.name = values.name;
					draft.amount = values.amount;
					draft.price = values.price;
					// Keep one assignment list per unit when the amount changes.
					draft.assignments = getAssignments({ ...item, amount: values.amount });
				});
			} else {
				itemCollection.insert({ id: crypto.randomUUID(), billId, ...values });
			}

			onDone();
		},
	});

	return (
		<form
			onSubmit={(event) => {
				event.preventDefault();
				void form.handleSubmit();
			}}
			className="flex flex-col gap-4"
		>
			<FieldGroup>
				<form.Field name="name">
					{(field) => {
						const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
						return (
							<Field data-invalid={isInvalid}>
								<FieldLabel htmlFor={field.name}>Name</FieldLabel>
								<Input
									id={field.name}
									name={field.name}
									value={field.state.value}
									onBlur={field.handleBlur}
									onChange={(event) => field.handleChange(event.target.value)}
									aria-invalid={isInvalid}
									autoFocus
								/>
								{isInvalid && <FieldError errors={field.state.meta.errors} />}
							</Field>
						);
					}}
				</form.Field>
				<div className="grid grid-cols-2 gap-4">
					<form.Field name="amount">
						{(field) => {
							const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
							return (
								<Field data-invalid={isInvalid}>
									<FieldLabel htmlFor={field.name}>Amount</FieldLabel>
									<Input
										id={field.name}
										name={field.name}
										type="number"
										inputMode="numeric"
										min={1}
										step={1}
										value={Number.isNaN(field.state.value) ? "" : field.state.value}
										onBlur={field.handleBlur}
										onChange={(event) => field.handleChange(event.target.valueAsNumber)}
										aria-invalid={isInvalid}
									/>
									{isInvalid && <FieldError errors={field.state.meta.errors} />}
								</Field>
							);
						}}
					</form.Field>
					<form.Field name="price">
						{(field) => {
							const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
							return (
								<Field data-invalid={isInvalid}>
									<FieldLabel htmlFor={field.name}>Price</FieldLabel>
									<InputGroup>
										<InputGroupAddon>
											<InputGroupText>Rp</InputGroupText>
										</InputGroupAddon>
										<InputGroupInput
											id={field.name}
											name={field.name}
											inputMode="numeric"
											autoComplete="off"
											value={formatRupiahInput(field.state.value)}
											onBlur={field.handleBlur}
											onChange={(event) => field.handleChange(parseRupiahInput(event.target.value))}
											aria-invalid={isInvalid}
										/>
									</InputGroup>
									{isInvalid && <FieldError errors={field.state.meta.errors} />}
								</Field>
							);
						}}
					</form.Field>
				</div>
			</FieldGroup>
			<DialogFooter>
				<DialogClose render={<Button type="button" variant="outline" />}>Cancel</DialogClose>
				<form.Subscribe selector={(state) => state.isSubmitting}>
					{(isSubmitting) => (
						<Button type="submit" disabled={isSubmitting}>
							{item ? "Save changes" : "Add item"}
						</Button>
					)}
				</form.Subscribe>
			</DialogFooter>
		</form>
	);
}
