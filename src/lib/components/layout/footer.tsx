import { siGithub } from "simple-icons";
import { cn } from "cn";
import { GITHUB_URL } from "#/lib/const/app";
import { TURNSTILE_PRIVACY_URL, TURNSTILE_TERMS_URL } from "#/lib/const/turnstile";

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
		<footer className="w-full border-t px-4 sm:px-8">
			<div className="flex flex-col items-center justify-between gap-2 py-4 text-sm sm:h-14 sm:flex-row sm:py-0">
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
			<p className="pb-4 text-center text-xs text-muted-foreground sm:text-left">
				This website uses Cloudflare Turnstile. Its{" "}
				<a
					href={TURNSTILE_PRIVACY_URL}
					target="_blank"
					rel="noreferrer"
					className="underline underline-offset-4 duration-150 ease-out hover:text-foreground"
				>
					Privacy Policy
				</a>{" "}
				and{" "}
				<a
					href={TURNSTILE_TERMS_URL}
					target="_blank"
					rel="noreferrer"
					className="underline underline-offset-4 duration-150 ease-out hover:text-foreground"
				>
					Terms
				</a>{" "}
				apply.
			</p>
		</footer>
	);
}
