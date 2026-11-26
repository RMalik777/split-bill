import { useNavigate, createFileRoute } from "@tanstack/react-router";
import { DatabaseIcon } from "lucide-react";

import { Button } from "#/lib/components/ui/button";
import { seedDemoData } from "#/lib/function/seed";

export const Route = createFileRoute("/(app)/settings/")({
	ssr: false,
	component: RouteComponent,
});

function RouteComponent() {
	const navigate = useNavigate();

	return (
		<div className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-8">
			<h1 className="text-2xl font-semibold">Settings</h1>
			{import.meta.env.DEV && (
				<section className="flex items-center justify-between gap-4 rounded-lg border p-4">
					<div className="flex flex-col gap-1">
						<h2 className="font-medium">Demo data</h2>
						<p className="text-sm text-muted-foreground">
							Development only. Adds 6 bills with people, items and assignments.
						</p>
					</div>
					<Button
						variant="outline"
						onClick={async () => {
							await seedDemoData();
							await navigate({ to: "/history" });
						}}
					>
						<DatabaseIcon data-icon="inline-start" />
						Add demo data
					</Button>
				</section>
			)}
		</div>
	);
}
