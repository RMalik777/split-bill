import type { LinkProps } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";

export type NavItem = {
	name: string;
	url: LinkProps["to"];
	icon: LucideIcon;
	child?: NavItem[];
};
