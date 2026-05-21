import { updateRow } from "@/lib/editable-actions";

/**
 * Factory for the standard PATCH handler used by every editable entity.
 * Each route file becomes a one-liner:
 *
 *   export const PATCH = makeUpdateHandler("suppliers", ["/database"]);
 */
export function makeUpdateHandler(
  table: string,
  pathsToRevalidate: string[] = []
) {
  return async function PATCH(req: Request): Promise<Response> {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return Response.json(
        { ok: false, error: "Invalid JSON body" },
        { status: 400 }
      );
    }

    const { id, fields } = (body ?? {}) as {
      id?: string;
      fields?: Record<string, unknown>;
    };

    if (!id || typeof id !== "string") {
      return Response.json({ ok: false, error: "Missing id" }, { status: 400 });
    }
    if (!fields || typeof fields !== "object" || Array.isArray(fields)) {
      return Response.json({ ok: false, error: "Missing fields" }, { status: 400 });
    }

    const result = await updateRow(table, id, fields, pathsToRevalidate);
    if (!result.ok) {
      return Response.json(result, { status: 500 });
    }
    return Response.json(result);
  };
}
