import { useForm } from "@tanstack/react-form";
import { useId } from "react";

import { ResponsiveDialog } from "#/lib/components/responsive-dialog";
import { Button } from "#/lib/components/ui/button";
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
	const formId = useId();

	return (
		<ResponsiveDialog
			open={open}
			onOpenChange={onOpenChange}
			title={person ? "Edit person" : "Add person"}
			description={person ? "Change the person details." : "Add a person to the bill."}
			footer={
				<>
					<Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
						Cancel
					</Button>
					{/* Outside the form element, so it submits through the `form` attribute. */}
					<Button type="submit" form={formId}>
						{person ? "Save changes" : "Add person"}
					</Button>
				</>
			}
		>
			<PersonForm id={formId} person={person} billId={billId} onDone={() => onOpenChange(false)} />
		</ResponsiveDialog>
	);
}

function PersonForm({
	id,
	person,
	billId,
	onDone,
}: Readonly<{ id: string; person?: Person; billId: string; onDone: () => void }>) {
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
			id={id}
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
		</form>
	);
}
