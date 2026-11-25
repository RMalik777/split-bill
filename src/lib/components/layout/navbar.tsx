import { Link } from "@tanstack/react-router";
import { SplitIcon } from "lucide-react";
import { cn } from "cn";

import { ModeToggle } from "#/lib/components/mode-toggle";
import { buttonVariants } from "#/lib/components/ui/button";
import { nav } from "#/lib/const/nav";

export function Navbar() {
	return (
		<header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur supports-backdrop-filter:bg-background/60">
			<div className="flex h-14 items-center gap-4 px-4 sm:px-8">
				<Link to="/" className="flex items-center gap-2 font-semibold tracking-tight">
					<SplitIcon className="size-5" />
					<span>Splitter</span>
				</Link>

				<nav className="ml-auto flex items-center gap-1">
					{nav.map((item) => (
						<Link
							key={item.name}
							to={item.url}
							activeOptions={{ exact: true }}
							className={cn(
								buttonVariants({ variant: "ghost", size: "sm" }),
								"text-muted-foreground data-[status=active]:bg-muted data-[status=active]:text-foreground",
							)}
						>
							<item.icon />
							<span className="hidden sm:inline">{item.name}</span>
						</Link>
					))}
				</nav>

				<ModeToggle />
			</div>
		</header>
	);
}
