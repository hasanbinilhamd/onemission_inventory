import { insertRow } from "@/lib/editable-actions";

/**
 * Factory for the standard POST/create handler used by every "+ Add" button.
 * Each route file becomes a one-liner:
 *
 *   export const POST = makeCreateHandler("suppliers", () => ({
 *     name: "Supplier baru",
 *     status: "active",
 *   }), ["/database"]);
 */
export function makeCreateHandler(
  table: string,
  defaults: () => Record<string, unknown>,
  pathsToRevalidate: string[] = []
) {
  return async function POST(req: Request): Promise<Response> {
    let body: Record<string, unknown> = {};
    try {
      const text = await req.text();
      if (text) body = JSON.parse(text) as Record<string, unknown>;
    } catch {
      return Response.json(
        { ok: false, error: "Invalid JSON body" },
        { status: 400 }
      );
    }

    // Server-side defaults + client overrides (e.g. client-supplied id)
    const fields = { ...defaults(), ...body };
    const result = await insertRow(table, fields, pathsToRevalidate);
    if (!result.ok) return Response.json(result, { status: 500 });
    return Response.json(result);
  };
}
