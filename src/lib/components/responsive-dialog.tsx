import { Drawer as DrawerPrimitive } from "@base-ui/react/drawer";
import type { ReactNode } from "react";

import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/lib/components/ui/dialog";
import {
	Drawer,
	DrawerContent,
	DrawerDescription,
	DrawerFooter,
	DrawerHeader,
	DrawerTitle,
} from "#/lib/components/ui/drawer";
import { useIsDesktop } from "#/lib/hooks/use-media-query";

interface ResponsiveDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	title: ReactNode;
	description?: ReactNode;
	/** Actions pinned below the body. On phones they stay visible while the body scrolls. */
	footer?: ReactNode;
	/** Extra classes for the desktop dialog, e.g. a wider `sm:max-w-*`. */
	dialogClassName?: string;
	children: ReactNode;
}

/**
 * A bottom drawer on phones and a centered dialog from the `sm` breakpoint up.
 * Children are mounted only while open, so their state resets on every open.
 */
export function ResponsiveDialog({
	open,
	onOpenChange,
	title,
	description,
	footer,
	dialogClassName,
	children,
}: Readonly<ResponsiveDialogProps>) {
	const isDesktop = useIsDesktop();

	if (isDesktop) {
		return (
			<Dialog open={open} onOpenChange={onOpenChange}>
				<DialogContent className={dialogClassName}>
					<DialogHeader>
						<DialogTitle>{title}</DialogTitle>
						{description && <DialogDescription>{description}</DialogDescription>}
					</DialogHeader>
					{children}
					{footer && <DialogFooter>{footer}</DialogFooter>}
				</DialogContent>
			</Dialog>
		);
	}

	return (
		<Drawer open={open} onOpenChange={onOpenChange} showSwipeHandle>
			{/* Keeps focused inputs above the on-screen keyboard. */}
			<DrawerPrimitive.VirtualKeyboardProvider>
				<DrawerContent>
					<DrawerHeader>
						<DrawerTitle>{title}</DrawerTitle>
						{description && <DrawerDescription>{description}</DrawerDescription>}
					</DrawerHeader>
					<div className="min-h-0 flex-1 overflow-y-auto p-4">{children}</div>
					{/* Top border and padding set the actions apart from the scrolling body, like DialogFooter. */}
					{footer && <DrawerFooter className="border-t pt-4">{footer}</DrawerFooter>}
				</DrawerContent>
			</DrawerPrimitive.VirtualKeyboardProvider>
		</Drawer>
	);
}
