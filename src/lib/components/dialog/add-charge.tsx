import { PlusIcon } from "lucide-react";
import { useId, useState } from "react";

import {
	ChargeFields,
	toChargeDraft,
	validateChargeDraft,
} from "#/lib/components/dialog/charge-fields";
import { ResponsiveDialog } from "#/lib/components/responsive-dialog";
import { Button } from "#/lib/components/ui/button";
import { addCharge } from "#/lib/function/charge";

import type { ChargeErrors } from "#/lib/components/dialog/charge-fields";

export function AddChargeDialog({ billId }: Readonly<{ billId: string }>) {
	const [open, setOpen] = useState(false);
	const formId = useId();

	return (
		<>
			<Button size="sm" variant="outline" onClick={() => setOpen(true)}>
				<PlusIcon data-icon="inline-start" />
				Add
			</Button>
			<ResponsiveDialog
				open={open}
				onOpenChange={setOpen}
				title="Add charge"
				description="Tax, service, a tip or a discount: anything on the bill that is not an item."
				dialogClassName="sm:max-w-md"
				footer={
					<>
						<Button type="button" variant="outline" onClick={() => setOpen(false)}>
							Cancel
						</Button>
						{/* Outside the form element, so it submits through the `form` attribute. */}
						<Button type="submit" form={formId}>
							Add charge
						</Button>
					</>
				}
			>
				<ChargeForm id={formId} billId={billId} onDone={() => setOpen(false)} />
			</ResponsiveDialog>
		</>
	);
}

/** Mounted only while the dialog is open, so every open starts empty. */
function ChargeForm({
	id,
	billId,
	onDone,
}: Readonly<{ id: string; billId: string; onDone: () => void }>) {
	const [draft, setDraft] = useState(() => toChargeDraft());
	// Errors show after the first submit, then follow the draft as it changes.
	const [submitted, setSubmitted] = useState(false);
	const { values, errors } = validateChargeDraft(draft);
	const shownErrors: ChargeErrors = submitted ? errors : {};

	return (
		<form
			id={id}
			onSubmit={(event) => {
				event.preventDefault();
				setSubmitted(true);
				if (!values) return;
				addCharge(billId, values);
				onDone();
			}}
		>
			<ChargeFields
				idPrefix="new-charge"
				draft={draft}
				errors={shownErrors}
				onChange={setDraft}
				autoFocus
			/>
		</form>
	);
}
