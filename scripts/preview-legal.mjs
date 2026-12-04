import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { renderLegal, legalPages } from "./legal-pages.mjs";
import { legalPath } from "../packages/core/src/legal-config.ts";
const destination = resolve(
  process.argv[2] || "/private/tmp/dinvenn-legal-preview",
);
for (const lang of ["nb", "en"])
  for (const page of legalPages) {
    const path = resolve(destination, legalPath(page, lang).slice(1));
    await mkdir(path, { recursive: true });
    await writeFile(
      resolve(path, "index.html"),
      renderLegal(page, lang, { preview: true }),
    );
  }
console.log(`Utkast med lesbar forhåndsvisning: ${destination}`);
