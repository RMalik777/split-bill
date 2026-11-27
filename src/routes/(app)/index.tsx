import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
	CameraIcon,
	ImageUpIcon,
	PencilLineIcon,
	ReceiptTextIcon,
	ScanLineIcon,
	XIcon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { CameraCapture } from "#/lib/components/dialog/camera-capture";
import { Button } from "#/lib/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/lib/components/ui/empty";
import { FieldSeparator } from "#/lib/components/ui/field";
import { createBill } from "#/lib/function/bill";

export const Route = createFileRoute("/(app)/")({
	component: UploadPage,
});

function UploadPage() {
	const navigate = useNavigate();
	const fileInputRef = useRef<HTMLInputElement>(null);
	const [cameraOpen, setCameraOpen] = useState(false);
	const [receipt, setReceipt] = useState<File | null>(null);
	const previewUrl = useObjectUrl(receipt);

	return (
		<div className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-8">
			<div className="flex flex-col gap-1">
				<h1 className="text-2xl font-semibold">New bill</h1>
				<p className="text-muted-foreground">Scan or upload a photo of the receipt to split it.</p>
			</div>

			<Empty className="border border-dashed">
				{previewUrl ? (
					<div className="relative w-full max-w-sm">
						<img
							src={previewUrl}
							alt="Receipt photo"
							className="max-h-96 w-full rounded-lg border object-contain"
						/>
						<Button
							variant="secondary"
							size="icon"
							className="absolute top-2 right-2"
							aria-label="Remove photo"
							onClick={() => setReceipt(null)}
						>
							<XIcon />
						</Button>
					</div>
				) : (
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<ReceiptTextIcon />
						</EmptyMedia>
						<EmptyTitle>Add receipt</EmptyTitle>
						<EmptyDescription>
							Take a photo with your camera or choose an image. The items are read from the receipt
							for you.
						</EmptyDescription>
					</EmptyHeader>
				)}
				<EmptyContent>
					<div className="grid w-full grid-cols-2 gap-2">
						<Button variant="outline" onClick={() => setCameraOpen(true)}>
							<CameraIcon data-icon="inline-start" />
							{receipt ? "Retake" : "Camera"}
						</Button>
						<Button variant="outline" onClick={() => fileInputRef.current?.click()}>
							<ImageUpIcon data-icon="inline-start" />
							Upload
						</Button>
					</div>
					<input
						ref={fileInputRef}
						type="file"
						accept="image/*"
						className="sr-only"
						tabIndex={-1}
						aria-label="Receipt photo"
						onChange={(event) => {
							const file = event.target.files?.[0];
							if (file) setReceipt(file);
							// Lets the same file be picked again after it is removed.
							event.target.value = "";
						}}
					/>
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

			<CameraCapture open={cameraOpen} onOpenChange={setCameraOpen} onCapture={setReceipt} />
		</div>
	);
}

/** An object URL for the file, revoked when the file changes or the component unmounts. */
function useObjectUrl(file: File | null) {
	const [url, setUrl] = useState<string | null>(null);

	useEffect(() => {
		if (!file) {
			setUrl(null);
			return;
		}
		const objectUrl = URL.createObjectURL(file);
		setUrl(objectUrl);
		return () => URL.revokeObjectURL(objectUrl);
	}, [file]);

	return url;
}
