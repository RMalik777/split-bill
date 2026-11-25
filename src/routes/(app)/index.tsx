import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { PencilLineIcon, ReceiptTextIcon, ScanLineIcon } from "lucide-react";

import { Button } from "#/lib/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/lib/components/ui/empty";
import { Field, FieldDescription, FieldLabel, FieldSeparator } from "#/lib/components/ui/field";
import { Input } from "#/lib/components/ui/input";
import { createBill } from "#/lib/function/bill";

export const Route = createFileRoute("/(app)/")({
	component: UploadPage,
});

function UploadPage() {
	const navigate = useNavigate();

	return (
		<div className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-8">
			<div className="flex flex-col gap-1">
				<h1 className="text-2xl font-semibold">New bill</h1>
				<p className="text-muted-foreground">Upload a photo of the receipt to split it.</p>
			</div>

			<Empty className="border border-dashed">
				<EmptyHeader>
					<EmptyMedia variant="icon">
						<ReceiptTextIcon />
					</EmptyMedia>
					<EmptyTitle>Upload receipt</EmptyTitle>
					<EmptyDescription>
						Take a photo or choose an image. The items are read from the receipt for you.
					</EmptyDescription>
				</EmptyHeader>
				<EmptyContent>
					<Field>
						<FieldLabel htmlFor="receipt" className="sr-only">
							Receipt photo
						</FieldLabel>
						<Input id="receipt" type="file" accept="image/*" capture="environment" />
						<FieldDescription>Receipt scanning is not set up yet.</FieldDescription>
					</Field>
					{/* TODO: send the photo to the AI parser, then create the bill with its items. */}
					<Button size="lg" className="w-full" disabled>
						<ScanLineIcon data-icon="inline-start" />
						Scan receipt
					</Button>
				</EmptyContent>
			</Empty>

			<FieldSeparator>or</FieldSeparator>
			<Button
				variant="ghost"
				className="self-center"
				onClick={async () => {
					const billId = await createBill();
					void navigate({ to: "/bill/$billId", params: { billId } });
				}}
			>
				<PencilLineIcon data-icon="inline-start" />
				Add items manually
			</Button>
		</div>
	);
}
