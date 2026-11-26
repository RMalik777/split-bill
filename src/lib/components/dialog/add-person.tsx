import { PlusIcon } from "lucide-react";
import { useState } from "react";

import { PersonFormDialog } from "#/lib/components/dialog/person-form";
import { Button } from "#/lib/components/ui/button";

export function AddPersonDialog({ billId }: Readonly<{ billId: string }>) {
	const [open, setOpen] = useState(false);

	return (
		<>
			<Button size="sm" onClick={() => setOpen(true)}>
				<PlusIcon data-icon="inline-start" />
				Add
			</Button>
			<PersonFormDialog open={open} onOpenChange={setOpen} billId={billId} />
		</>
	);
}
