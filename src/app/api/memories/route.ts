import { randomUUID } from "node:crypto";
import { allow, clientIp, query } from "@/lib/db";
import { readBody, text } from "@/lib/validation";

// New memories wait for approval in /admin before anyone else can see them.
export async function POST(request: Request) {
  const body = await readBody(request);
  const quote = text(body.quote, 300);
  const author = text(body.author, 60);
  const city = text(body.city, 60) || "Karnataka";
  if (quote.length < 5 || !author) {
    return Response.json({ error: "Please add your memory and your name." }, { status: 400 });
  }
  try {
    if (!(await allow(`memory:${clientIp(request.headers)}`, 5, 3600))) {
      return Response.json({ error: "Thank you! Please try again in an hour." }, { status: 429 });
    }
    await query("INSERT INTO memories (id, quote, author, city) VALUES ($1, $2, $3, $4)", [randomUUID(), quote, author, city]);
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Could not save memory", error);
    return Response.json({ error: "We could not save your memory. Please try again." }, { status: 500 });
  }
}
