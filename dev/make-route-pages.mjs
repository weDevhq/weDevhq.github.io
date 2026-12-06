// Static host serves SPA deep links only when the path maps to a directory
// (no trailing slash -> 404, with slash -> index.html). Copy index.html into
// every public route directory so shared/direct links work.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const dist = "dist";
const index = readFileSync(join(dist, "index.html"), "utf8");

const routes = ["about", "careers", "contact", "privacy", "services", "work", "admin"];

const jobs = JSON.parse(readFileSync(join(dist, "data", "jobs.json"), "utf8"));
for (const job of jobs) routes.push(`careers/${job.slug}`);

for (const route of routes) {
  const dir = join(dist, ...route.split("/"));
  mkdirSync(dir, { recursive: true });
  copyFileSync(join(dist, "index.html"), join(dir, "index.html"));
}

console.log(`route pages: ${routes.length} (${routes.join(", ")})`);
