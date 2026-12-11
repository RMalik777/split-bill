import {
	IMAGE_JPEG_QUALITY,
	IMAGE_MAX_SIDE,
	IMAGE_PASSTHROUGH_MAX_BYTES,
	IMAGE_PASSTHROUGH_TYPES,
} from "#/lib/const/ai";

/**
 * Makes the image small enough to upload. A small JPEG, PNG or WebP image is
 * returned unchanged, because re-encoding it loses quality for no gain.
 * Any other image becomes a JPEG copy whose longest side is at most `maxSide`
 * pixels; the receipt stays readable at this size.
 */
export async function shrinkImage(
	file: File,
	maxSide = IMAGE_MAX_SIDE,
	quality = IMAGE_JPEG_QUALITY,
): Promise<File> {
	const bitmap = await createImageBitmap(file);
	const longestSide = Math.max(bitmap.width, bitmap.height);

	if (
		longestSide <= maxSide &&
		file.size <= IMAGE_PASSTHROUGH_MAX_BYTES &&
		IMAGE_PASSTHROUGH_TYPES.has(file.type)
	) {
		bitmap.close();
		return file;
	}

	const scale = Math.min(1, maxSide / longestSide);
	const width = Math.round(bitmap.width * scale);
	const height = Math.round(bitmap.height * scale);

	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	const context = canvas.getContext("2d");
	if (!context) throw new Error("Canvas is not available.");
	context.drawImage(bitmap, 0, 0, width, height);
	bitmap.close();

	const blob = await new Promise<Blob | null>((resolve) =>
		canvas.toBlob(resolve, "image/jpeg", quality),
	);
	if (!blob) throw new Error("Could not encode the image.");
	return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
}
