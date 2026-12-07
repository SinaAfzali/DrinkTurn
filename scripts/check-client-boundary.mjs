import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const clientOutput = join(process.cwd(), ".next", "static");
const forbiddenNames = [
  "SUPABASE_SERVICE_ROLE_KEY",
  "CRON_SECRET",
  "EMAIL_PROVIDER_API_KEY",
  "DATABASE_URL",
];

async function collectFiles(directory) {
  let entries;

  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch (error) {
    if (error.code === "ENOENT") {
      throw new Error("Client build output was not found; run next build first.");
    }
    throw error;
  }

  const files = [];
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectFiles(path)));
    } else if (entry.isFile() && entry.name.endsWith(".js")) {
      files.push(path);
    }
  }
  return files;
}

const files = await collectFiles(clientOutput);
const violations = [];

for (const file of files) {
  const content = await readFile(file, "utf8");
  for (const name of forbiddenNames) {
    if (content.includes(name)) violations.push(`${name} in ${file}`);
  }
}

if (violations.length > 0) {
  console.error("Server-only environment names found in client output:");
  for (const violation of violations) console.error(`- ${violation}`);
  process.exitCode = 1;
} else {
  console.log(`Client boundary check passed (${files.length} JavaScript assets scanned).`);
}
