// @ts-check
import { readFile, readdir, writeFile } from "node:fs/promises";
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";

import react from "@astrojs/react";

import tailwindcss from "@tailwindcss/vite";

const articleDates = new Map();
export default defineConfig({
  site: "https://cristianbgp.com",
  markdown: {
    syntaxHighlight: "prism",
  },
  integrations: [
    mdx(),
    {
      name: "article-metadata",
      hooks: {
        "astro:build:done": async ({ dir }) => {
          const root = new URL("articles/", dir);
          const files = await readdir(root, { recursive: true });
          const headers = [];
          for (const file of files.filter(name => name.endsWith(".md")).sort()) {
            const html = await readFile(new URL(file.slice(0, -3) + "/index.html", root), "utf8");
            const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
            const date = html.match(/"dateModified":"([^"]+)"/)?.[1];
            if (!canonical || !date) throw new Error("Missing article metadata for " + file);
            articleDates.set(canonical, date);
            headers.push(`/articles/${file}\n  Content-Type: text/markdown; charset=utf-8\n  Link: <${canonical}>; rel="canonical"\n`);
          }
          await writeFile(new URL("_headers", dir), headers.join("\n"));
        },
      },
    },
    sitemap({
      serialize(item) {
        const date = articleDates.get(item.url);
        return date ? { ...item, lastmod: date } : item;
      },
    }),
    react(),
  ],

  vite: {
    plugins: [tailwindcss()],
  },
});
