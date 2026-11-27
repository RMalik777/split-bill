import { CameraIcon, CameraOffIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { ResponsiveDialog } from "#/lib/components/responsive-dialog";
import { Button } from "#/lib/components/ui/button";

interface CameraCaptureProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onCapture: (file: File) => void;
}

export function CameraCapture({ open, onOpenChange, onCapture }: Readonly<CameraCaptureProps>) {
	return (
		<ResponsiveDialog
			open={open}
			onOpenChange={onOpenChange}
			title="Scan receipt"
			description="Fit the whole receipt in the frame, then take the photo."
		>
			<CameraView
				onCapture={(file) => {
					onCapture(file);
					onOpenChange(false);
				}}
			/>
		</ResponsiveDialog>
	);
}

type CameraState =
	{ status: "starting" } | { status: "ready" } | { status: "error"; message: string };

function CameraView({ onCapture }: Readonly<{ onCapture: (file: File) => void }>) {
	const videoRef = useRef<HTMLVideoElement>(null);
	const [state, setState] = useState<CameraState>({ status: "starting" });

	useEffect(() => {
		if (!("mediaDevices" in navigator)) {
			setState({
				status: "error",
				message: "This browser cannot open the camera here. Upload a photo instead.",
			});
			return;
		}

		let stream: MediaStream | undefined;
		let cancelled = false;

		navigator.mediaDevices
			.getUserMedia({
				audio: false,
				video: {
					// "ideal" falls back to any camera on devices with no rear camera, such as laptops.
					facingMode: { ideal: "environment" },
					width: { ideal: 1920 },
					height: { ideal: 1080 },
				},
			})
			.then((media) => {
				if (cancelled) {
					stopStream(media);
					return;
				}
				stream = media;
				const video = videoRef.current;
				if (video) {
					video.srcObject = media;
					void video.play();
				}
				setState({ status: "ready" });
			})
			.catch((error: unknown) => {
				if (!cancelled) setState({ status: "error", message: cameraErrorMessage(error) });
			});

		return () => {
			cancelled = true;
			if (stream) stopStream(stream);
		};
	}, []);

	function capture() {
		const video = videoRef.current;
		if (!video || video.videoWidth === 0) return;

		// The preview crops the stream to fill its box (object-cover). Crop the photo the same way,
		// so it matches what the user saw, e.g. a landscape laptop camera in a portrait box.
		const { videoWidth, videoHeight, clientWidth, clientHeight } = video;
		const boxRatio = clientWidth / clientHeight;
		let width = videoWidth;
		let height = videoHeight;
		if (videoWidth / videoHeight > boxRatio) width = Math.round(videoHeight * boxRatio);
		else height = Math.round(videoWidth / boxRatio);

		const canvas = document.createElement("canvas");
		canvas.width = width;
		canvas.height = height;
		canvas
			.getContext("2d")
			?.drawImage(
				video,
				(videoWidth - width) / 2,
				(videoHeight - height) / 2,
				width,
				height,
				0,
				0,
				width,
				height,
			);
		canvas.toBlob(
			(blob) => {
				if (!blob) return;
				onCapture(new File([blob], `receipt-${Date.now()}.jpg`, { type: "image/jpeg" }));
			},
			"image/jpeg",
			0.9,
		);
	}

	return (
		<div className="flex flex-col gap-4">
			{/* The height cap keeps "Take photo" on screen in short viewports, such as an iPhone SE. */}
			<div className="relative aspect-3/4 max-h-[calc(100dvh-18rem)] w-full overflow-hidden rounded-lg bg-black sm:aspect-4/3">
				<video
					ref={videoRef}
					className="size-full object-cover"
					autoPlay
					muted
					playsInline
					aria-label="Camera preview"
				/>
				{state.status === "starting" && (
					<p className="absolute inset-0 flex items-center justify-center text-sm text-white/80">
						Opening camera…
					</p>
				)}
				{state.status === "error" && (
					<div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-6 text-center text-sm text-white/80">
						<CameraOffIcon className="size-6" />
						<p>{state.message}</p>
					</div>
				)}
			</div>
			<Button size="lg" className="w-full" disabled={state.status !== "ready"} onClick={capture}>
				<CameraIcon data-icon="inline-start" />
				Take photo
			</Button>
		</div>
	);
}

function stopStream(stream: MediaStream) {
	for (const track of stream.getTracks()) track.stop();
}

function cameraErrorMessage(error: unknown): string {
	if (error instanceof DOMException) {
		switch (error.name) {
			case "NotAllowedError":
				return "Camera access is blocked. Allow it in your browser settings, or upload a photo instead.";
			case "NotFoundError":
			case "OverconstrainedError":
				return "No camera was found. Upload a photo instead.";
			case "NotReadableError":
				return "Another app is using the camera. Close it and try again.";
		}
	}
	return "The camera could not start. Upload a photo instead.";
}
