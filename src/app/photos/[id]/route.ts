import { query } from "@/lib/db";

/** Serves a product photo. Every upload gets a new id, so it can be cached for good. */
export async function GET(_request: Request, { params }: RouteContext<"/photos/[id]">) {
  const [photo] = await query<{ data: Uint8Array<ArrayBuffer> }>("SELECT data FROM product_photos WHERE id = $1", [(await params).id]);
  if (!photo) return new Response("Not found", { status: 404 });
  return new Response(photo.data, {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
