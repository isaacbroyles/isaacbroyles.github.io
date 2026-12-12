// Prints the median Lighthouse category scores per URL from `lhci collect` output.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const dir = ".lighthouseci";
const cats = ["performance", "accessibility", "best-practices", "seo"];
const byUrl = new Map();

for (const f of readdirSync(dir).filter((n) => /^lhr-.*\.json$/.test(n))) {
  const lhr = JSON.parse(readFileSync(join(dir, f), "utf8"));
  const path = new URL(lhr.finalDisplayedUrl || lhr.finalUrl).pathname;
  if (!byUrl.has(path)) byUrl.set(path, []);
  byUrl.get(path).push(lhr);
}

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
};

console.log(["URL".padEnd(34), ...cats.map((c) => c.padStart(15)), "LCP ms".padStart(8)].join(" "));
for (const [path, runs] of byUrl) {
  const scores = cats.map((c) => Math.round(median(runs.map((r) => r.categories[c].score)) * 100));
  const lcp = Math.round(median(runs.map((r) => r.audits["largest-contentful-paint"].numericValue)));
  console.log([path.padEnd(34), ...scores.map((s) => String(s).padStart(15)), String(lcp).padStart(8)].join(" "));
}
