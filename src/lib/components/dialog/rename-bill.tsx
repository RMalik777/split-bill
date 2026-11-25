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
import { renameBill } from "#/lib/function/bill";
import { billNameSchema } from "#/lib/schemas/bill";

import type { Bill } from "#/lib/types/bill";

interface RenameBillDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	bill: Bill;
}

export function RenameBillDialog({ open, onOpenChange, bill }: Readonly<RenameBillDialogProps>) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Rename bill</DialogTitle>
					<DialogDescription>Give the bill a name you will recognize later.</DialogDescription>
				</DialogHeader>
				{/* Mounted only while open, so the field resets to the current name on every open. */}
				<RenameBillForm bill={bill} onDone={() => onOpenChange(false)} />
			</DialogContent>
		</Dialog>
	);
}

function RenameBillForm({ bill, onDone }: Readonly<{ bill: Bill; onDone: () => void }>) {
	const form = useForm({
		defaultValues: { name: bill.name },
		validators: { onSubmit: billNameSchema },
		onSubmit: ({ value }) => {
			renameBill(bill.id, value.name);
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
									onFocus={(event) => event.currentTarget.select()}
								/>
								{isInvalid && <FieldError errors={field.state.meta.errors} />}
							</Field>
						);
					}}
				</form.Field>
			</FieldGroup>
			<DialogFooter>
				<DialogClose render={<Button type="button" variant="outline" />}>Cancel</DialogClose>
				<Button type="submit">Save</Button>
			</DialogFooter>
		</form>
	);
}
