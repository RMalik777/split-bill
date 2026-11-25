import { siGithub } from "simple-icons";
import { cn } from "cn";
import { GITHUB_URL } from "#/lib/const/app";

const linkClass = cn(
	"text-muted-foreground duration-150 ease-out hover:text-foreground hover:underline",
);

function GithubIcon(props: React.ComponentProps<"svg">) {
	return (
		<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
			<path d={siGithub.path} />
		</svg>
	);
}

export function Footer() {
	return (
		<footer className="w-full border-t">
			<div className="flex flex-col items-center justify-between gap-2 px-4 py-4 text-sm sm:h-14 sm:flex-row sm:px-8 sm:py-0">
				<div className="flex items-center gap-2">
					<a href="https://raflimalik.com" target="_blank" className={linkClass}>
						&copy; {new Date().getFullYear()} Rafli Malik
					</a>
					<span className="text-muted-foreground">·</span>
					<a
						href={`${GITHUB_URL}/blob/main/LICENSE`}
						target="_blank"
						rel="noreferrer"
						className={linkClass}
					>
						MIT License
					</a>
				</div>
				<a
					href={GITHUB_URL}
					target="_blank"
					rel="noreferrer"
					aria-label="GitHub repository"
					className="flex items-center gap-1.5 text-muted-foreground duration-150 ease-out hover:text-foreground"
				>
					<GithubIcon className="size-4" />
					<span>GitHub</span>
				</a>
			</div>
		</footer>
	);
}
