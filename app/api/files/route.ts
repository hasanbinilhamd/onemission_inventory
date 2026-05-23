import { NextResponse } from "next/server";
import { readdir, readFile, stat } from "fs/promises";
import { join } from "path";

const PROJECT_ROOT = process.cwd();
const ALLOWED_PATHS = [
  "app",
  "components",
  "lib",
  "public",
  "package.json",
  "tsconfig.json",
  "next.config.js",
  ".env.local",
];

interface FileItem {
  name: string;
  type: "file" | "directory";
  path: string;
  size?: number;
  modified?: string;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const dir = searchParams.get("dir") || ".";

    // Security: only allow specific paths
    if (!dir.startsWith(".") && !ALLOWED_PATHS.includes(dir)) {
      return NextResponse.json(
        { error: "Path not allowed" },
        { status: 403 }
      );
    }

    const fullPath = join(PROJECT_ROOT, dir);
    const files: FileItem[] = [];

    try {
      const entries = await readdir(fullPath, { withFileTypes: true });

      for (const entry of entries) {
        // Skip node_modules and hidden files
        if (
          entry.name === "node_modules" ||
          entry.name === ".next" ||
          entry.name.startsWith(".")
        ) {
          continue;
        }

        const filePath = join(fullPath, entry.name);
        const stats = await stat(filePath);

        files.push({
          name: entry.name,
          type: entry.isDirectory() ? "directory" : "file",
          path: `${dir}/${entry.name}`.replace(/^\.\//, ""),
          size: entry.isFile() ? stats.size : undefined,
          modified: stats.mtime.toISOString(),
        });
      }
    } catch (error) {
      return NextResponse.json(
        { error: "Failed to read directory" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      path: dir,
      files: files.sort((a, b) => {
        // Directories first, then files
        if (a.type !== b.type) {
          return a.type === "directory" ? -1 : 1;
        }
        return a.name.localeCompare(b.name);
      }),
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
