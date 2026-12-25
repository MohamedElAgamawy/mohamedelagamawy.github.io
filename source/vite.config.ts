import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fill } from "./home/src/page";
const app = process.env.APP ?? "shop", names = { entryFileNames: "a/[hash].js", chunkFileNames: "a/[hash].js", assetFileNames: "a/[hash][extname]" };
// Moving between the home page and a project fades instead of flashing.
const page = { name: "page", transformIndexHtml: (html: string) => (app === "home" ? fill(html) : html.replace("</head>", "<style>@view-transition{navigation:auto}</style></head>")) };
export default defineConfig({ root: app, base: "./", plugins: [react(), page], worker: { format: "es", rollupOptions: { output: names } }, server: { port: Number(process.env.PORT ?? 8130) }, build: { outDir: `../dist/${app}`, emptyOutDir: true, chunkSizeWarningLimit: 1400, rollupOptions: { output: names } } });
