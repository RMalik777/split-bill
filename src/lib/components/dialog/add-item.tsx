import { PlusIcon } from "lucide-react";
import { useState } from "react";

import { ItemFormDialog } from "#/lib/components/dialog/item-form";
import { Button } from "#/lib/components/ui/button";

export function AddItemDialog({ billId }: Readonly<{ billId: string }>) {
	const [open, setOpen] = useState(false);

	return (
		<>
			<Button size="sm" onClick={() => setOpen(true)}>
				<PlusIcon data-icon="inline-start" />
				Add
			</Button>
			<ItemFormDialog open={open} onOpenChange={setOpen} billId={billId} />
		</>
	);
}
