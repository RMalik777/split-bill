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
import { renamePerson } from "#/lib/function/person";
import { personFormSchema } from "#/lib/schemas/person";
import { personCollection } from "#/lib/server/storage/table";

import type { Person } from "#/lib/types/person";

interface PersonFormDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	/** Pass a person to edit them. Omit to add a new person. */
	person?: Person;
	/** Bill that new people are added to. */
	billId: string;
}

export function PersonFormDialog({
	open,
	onOpenChange,
	person,
	billId,
}: Readonly<PersonFormDialogProps>) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>{person ? "Edit person" : "Add person"}</DialogTitle>
					<DialogDescription>
						{person ? "Change the person details." : "Add a person to the bill."}
					</DialogDescription>
				</DialogHeader>
				{/* Mounted only while open, so default values reset on every open. */}
				<PersonForm person={person} billId={billId} onDone={() => onOpenChange(false)} />
			</DialogContent>
		</Dialog>
	);
}

function PersonForm({
	person,
	billId,
	onDone,
}: Readonly<{ person?: Person; billId: string; onDone: () => void }>) {
	const form = useForm({
		defaultValues: {
			name: person?.name ?? "",
		},
		validators: { onSubmit: personFormSchema },
		onSubmit: ({ value }) => {
			const name = value.name.trim();

			if (person) {
				renamePerson(person.id, name);
			} else {
				personCollection.insert({ id: crypto.randomUUID(), billId, name });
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
			</FieldGroup>
			<DialogFooter>
				<DialogClose render={<Button type="button" variant="outline" />}>Cancel</DialogClose>
				<form.Subscribe selector={(state) => state.isSubmitting}>
					{(isSubmitting) => (
						<Button type="submit" disabled={isSubmitting}>
							{person ? "Save changes" : "Add person"}
						</Button>
					)}
				</form.Subscribe>
			</DialogFooter>
		</form>
	);
}
