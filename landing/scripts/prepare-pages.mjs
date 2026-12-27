import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { isAbsolute, join } from "node:path";
import { fileURLToPath } from "node:url";

const target = process.argv[2];
if (process.argv.length !== 3 || !isAbsolute(target)) {
  throw new Error("Usage: npm run build:pages -- /absolute/path/to/docs");
}
if (existsSync(target) && readdirSync(target).length) {
  throw new Error("Choose a new or empty directory for the Pages build.");
}

const root = fileURLToPath(new URL("../", import.meta.url));
const client = join(root, "dist/client");
const manifest = JSON.parse(readFileSync(join(client, ".vite/manifest.json"), "utf8"));
const assets = new Set();

// Only publish assets reachable from the landing page, excluding unrelated public files.
function collect(key) {
  const chunk = manifest[key];
  if (assets.has(chunk.file)) return;
  assets.add(chunk.file);
  for (const item of [...(chunk.css ?? []), ...(chunk.assets ?? [])]) assets.add(item);
  for (const child of [...(chunk.imports ?? []), ...(chunk.dynamicImports ?? [])]) collect(child);
}
collect("index.html");
for (const file of assets) {
  if (!/^assets\/[\w-]+\.(js|css|woff2|svg)$/.test(file)) throw new Error("Unexpected asset: " + file);
}

const packages = [
  "@fontsource-variable/inter", "@fontsource/ibm-plex-mono",
  "@phosphor-icons/react", "react", "react-dom", "scheduler",
];
const notices = packages.map(name =>
  name + "\n\n" + readFileSync(join(root, "node_modules", name, "LICENSE"), "utf8")
);

mkdirSync(join(target, "assets"), { recursive: true });
for (const file of ["index.html", ...assets]) copyFileSync(join(client, file), join(target, file));
writeFileSync(join(target, "THIRD-PARTY-NOTICES.txt"), notices.join("\n\n"));
writeFileSync(join(target, ".nojekyll"), "");
console.log("Prepared GitHub Pages with " + assets.size + " referenced assets.");
