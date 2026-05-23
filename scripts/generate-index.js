#!/usr/bin/env node
/**
 * generate-index.js
 * Reads dist/client assets and writes a proper index.html for Netlify (SPA mode).
 * Run after `npm run build`.
 */
import { readFileSync, writeFileSync, readdirSync } from "fs";
import { join, resolve } from "path";

const distClient = resolve("dist/client");
const assetsDir = join(distClient, "assets");

// Find the entry JS (largest JS file — the main bundle)
const files = readdirSync(assetsDir);

const jsFiles = files.filter((f) => f.endsWith(".js") && !f.startsWith("_"));
const cssFiles = files.filter((f) => f.endsWith(".css"));

// Pick the largest JS file as the entry bundle
function fileSizeOf(name) {
  const { size } = readFileSync(join(assetsDir, name));
  return size;
}

// Read sizes
const jsSizes = jsFiles.map((f) => ({ f, size: readFileSync(join(assetsDir, f)).length }));
jsSizes.sort((a, b) => b.size - a.size);

// The main entry is typically the largest bundle (contains React + router)
const entryJs = jsSizes[0]?.f;
const entryCss = cssFiles[0];

if (!entryJs) {
  console.error("❌  Could not find entry JS bundle in dist/client/assets");
  process.exit(1);
}

console.log(`✔  Entry JS : assets/${entryJs}`);
if (entryCss) console.log(`✔  Entry CSS: assets/${entryCss}`);

const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Florence Glow | Aesthetic &amp; Beauty Clinic</title>
    <meta name="description" content="Florence Glow – Premium aesthetic and beauty clinic offering expert skin treatments, anti-aging solutions, and personalised care." />
    <link rel="icon" type="image/png" href="/favicon.png" />
    <link rel="apple-touch-icon" href="/favicon.png" />
    ${entryCss ? `<link rel="stylesheet" href="/assets/${entryCss}" />` : ""}
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/assets/${entryJs}"></script>
  </body>
</html>
`;

const outPath = join(distClient, "index.html");
writeFileSync(outPath, html, "utf-8");
console.log(`✅  Written: ${outPath}`);
