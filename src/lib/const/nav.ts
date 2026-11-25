import { HistoryIcon, HouseIcon, SettingsIcon } from "lucide-react";

import type { NavItem } from "#/lib/types/route";

export const nav: NavItem[] = [
	{ name: "Home", url: "/", icon: HouseIcon },
	{ name: "History", url: "/history", icon: HistoryIcon },
	{ name: "Settings", url: "/settings", icon: SettingsIcon },
];
