import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const targetPath = resolve(
  process.argv[2] ?? "sources/disco-elysium/quotes/quotes.json",
);
const timestampInput = process.argv[3] ?? new Date().toISOString();
const refreshedAt = new Date(timestampInput).toISOString();
const source = await readFile(targetPath, "utf8");
const fieldPattern = /^  "refreshed_at": (?:null|"[^"]*"),?$/m;
const timestampField = `  "refreshed_at": ${JSON.stringify(refreshedAt)},`;

let updated;
if (fieldPattern.test(source)) {
  updated = source.replace(fieldPattern, timestampField);
} else if (source.startsWith("{\n")) {
  updated = source.replace("{\n", `{
${timestampField}
`);
} else {
  throw new Error(`Unexpected JSON format in ${targetPath}`);
}

await writeFile(targetPath, updated);
