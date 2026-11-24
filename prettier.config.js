//  @ts-check

/** @type {import('prettier').Config & import('prettier-plugin-tailwindcss').PluginOptions} */
const config = {
	tabWidth: 2,
	useTabs: true,
	printWidth: 100,
	plugins: ["prettier-plugin-tailwindcss"],
	tailwindStylesheet: "./src/styles.css",
	tailwindFunctions: ["cva", "cn", "clsx", "tv", "twMerge"],
};

export default config;
