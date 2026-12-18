/**
 * Build the clean public distribution for the zaynemundo.com Worker.
 * Only files copied here are uploaded by Cloudflare Workers Static Assets.
 */
import { copyFileSync, cpSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const publicEntries = ["index.html", "favicon.svg", "robots.txt", "sitemap.xml"];

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

for (const entry of publicEntries) {
  copyFileSync(path.join(root, entry), path.join(dist, entry));
}
cpSync(path.join(root, "assets"), path.join(dist, "assets"), { recursive: true });

function countFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).reduce(
    (total, entry) =>
      total + (entry.isDirectory() ? countFiles(path.join(directory, entry.name)) : 1),
    0,
  );
}

console.log(`Built portfolio-site/dist (${countFiles(dist)} files).`);
