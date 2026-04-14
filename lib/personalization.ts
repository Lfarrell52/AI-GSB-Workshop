import fs from "node:fs";
import path from "node:path";

let cached: { value: string; mtime: number } | null = null;

/** Reads CLAUDE.md from the project root. Cached by mtime to avoid repeated disk reads. */
export function readClaudeMd(): string {
  try {
    const file = path.join(process.cwd(), "CLAUDE.md");
    const stat = fs.statSync(file);
    if (cached && cached.mtime === stat.mtimeMs) return cached.value;
    const raw = fs.readFileSync(file, "utf8");
    cached = { value: raw, mtime: stat.mtimeMs };
    return raw;
  } catch {
    return "";
  }
}

export function buildSystemContext(override?: string): string {
  const base = readClaudeMd().trim();
  const trimmedOverride = (override ?? "").trim();
  const sections: string[] = [];
  if (base) sections.push(`<profile_from_file>\n${base}\n</profile_from_file>`);
  if (trimmedOverride)
    sections.push(`<profile_override>\n${trimmedOverride}\n</profile_override>`);
  if (!sections.length) {
    sections.push(
      "<profile_from_file>\nNo profile supplied. Ask neutral, general-audience questions calibrated to the selected difficulty.\n</profile_from_file>"
    );
  }
  return sections.join("\n\n");
}
