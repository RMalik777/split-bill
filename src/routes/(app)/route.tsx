import { createFileRoute, Outlet } from "@tanstack/react-router";
import { Navbar } from "#/lib/components/layout/navbar";
import { Footer } from "#/lib/components/layout/footer";

export const Route = createFileRoute("/(app)")({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<div className="flex min-h-svh flex-col">
			<Navbar />
			<main className="flex-1">
				<Outlet />
			</main>
			<Footer />
		</div>
	);
}
