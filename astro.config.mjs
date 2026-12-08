import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import tailwind from "@astrojs/tailwind";

export default defineConfig({
  site: "http://127.0.0.1:4331",
  integrations: [mdx(), sitemap(), tailwind()],
});
