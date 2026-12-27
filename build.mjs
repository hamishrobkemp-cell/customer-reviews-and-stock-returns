import { build } from "esbuild";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL(".", import.meta.url)));
const text = (p) => readFile(p, "utf8");
const dir = "./";
const font = await readFile(
  "node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  "base64",
);
const css = (
  (await text("tape/style.css")) +
  "\n" +
  (await text("disclosure/style.css"))
).replace(
  /url\(\s*['"]@fontsource-variable[^)]+\)/,
  "url(data:font/woff2;base64," + font + ")",
);
if (!css.includes("data:font/woff2")) throw new Error("Font did not embed");
const output = await build({
  stdin: {
    contents: `import React from 'react'
    import {createRoot} from 'react-dom/client'
    import Portfolio from './disclosure/Dashboard'
    createRoot(document.getElementById("report")).render(<Portfolio />)`,
    loader: "tsx",
    resolveDir: process.cwd(),
  },
  write: false,
  bundle: true,
  minify: true,
  legalComments: "none",
  jsx: "automatic",
  platform: "browser",
  target: ["es2020"],
  define: {
    "process.env.NEXT_PUBLIC_RELEASE": '"offline"',
    "process.env.NODE_ENV": '"production"',
  },
});
const licenses = (
  await Promise.all(
    ["react", "react-dom", "scheduler", "@fontsource-variable/inter"].map(
      async (k) => k + "\n" + (await text("node_modules/" + k + "/LICENSE")),
    ),
  )
).join("\n\n");
const script = output.outputFiles[0].text.replaceAll("</script", "<\\/script");
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Customer Reviews &amp; Stock Returns | Hamish Kemp</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; font-src data:; img-src data:; base-uri 'none'; form-action 'none'">
<style>${css}</style></head><body><div id="report"></div>
<noscript>Turn on JavaScript in a browser to explore the study. The README contains the main results.</noscript>
<script>${script}</script><!-- Third-party credits
${licenses.replaceAll("--", "–")} --></body></html>`;
await writeFile(dir + "Open dashboard.html", html);
await writeFile(dir + "THIRD_PARTY.txt", licenses);
console.log(
  "Built a self-contained " +
    Math.round(Buffer.byteLength(html) / 1024) +
    " KB exhibit.",
);
