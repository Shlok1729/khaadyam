// Runs the real site against a fake Razorpay and a throwaway database.
// Stop "npm run dev" first: Next.js allows one dev server per folder.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createHmac } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";

const PORT = 4310;
const SITE = `http://localhost:${PORT}`;
const SECRET = "test_secret";
const WEBHOOK_SECRET = "test_webhook_secret";
const dbDir = mkdtempSync(join(tmpdir(), "khaadyam-test-"));

const remote = { orders: new Map(), payments: new Map(), plans: new Map(), subscriptions: new Map() };
let counter = 0;
const razorpay = createServer(async (req, res) => {
  let raw = "";
  for await (const chunk of req) raw += chunk;
  const body = raw ? JSON.parse(raw) : {};
  const path = req.url.split("/").filter(Boolean);
  const reply = (value) => {
    res.statusCode = value ? 200 : 404;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(value ?? { error: "not found" }));
  };
  const create = (kind, prefix) => {
    const item = { ...body, id: `${prefix}_${++counter}`, status: "created" };
    remote[kind].set(item.id, item);
    return reply(item);
  };
  if (req.method === "POST" && path.length === 1) {
    return create(path[0], { orders: "order", plans: "plan", subscriptions: "sub" }[path[0]]);
  }
  if (path[0] === "orders" && path[2] === "payments") {
    return reply({ items: [...remote.payments.values()].filter((p) => p.order_id === path[1]) });
  }
  const item = remote[path[0]]?.get(path[1]);
  if (item && path[2]) item.status = { capture: "captured", pause: "paused", resume: "active", cancel: "cancelled" }[path[2]];
  return reply(item);
});

let site;
let log = "";
before(async () => {
  await new Promise((resolve) => razorpay.listen(0, resolve));
  site = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", "-p", String(PORT)], {
    env: {
      ...process.env,
      DATABASE_URL: "",
      LOCAL_DB_DIR: dbDir,
      RAZORPAY_API_BASE: `http://localhost:${razorpay.address().port}`,
      RAZORPAY_KEY_ID: "rzp_test_key",
      RAZORPAY_KEY_SECRET: SECRET,
      RAZORPAY_WEBHOOK_SECRET: WEBHOOK_SECRET,
      NEXT_PUBLIC_WHATSAPP_NUMBER: "919000000000",
      CASH_ON_DELIVERY: "on",
      ADMIN_PASSWORD: "a-long-test-password",
      RESEND_API_KEY: "",
    },
  });
  site.stdout.on("data", (d) => (log += d));
  site.stderr.on("data", (d) => (log += d));
  for (let i = 0; i < 120; i++) {
    if (await fetch(`${SITE}/api/storefront`).then((r) => r.ok, () => false)) return;
    if (site.exitCode !== null) break;
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`The site did not start:\n${log}`);
});
after(() => {
  site?.kill();
  razorpay.close();
  rmSync(dbDir, { recursive: true, force: true });
});

const customer = { name: "Test Person", phone: "+91 98450 00000", email: "", line1: "12 Test Road", line2: "", city: "Davangere", state: "Karnataka", pincode: "577002" };
const lines = [{ variantId: "lime-pickle", quantity: 2 }, { variantId: "chakkuli", quantity: 1 }];
const TOTAL = 2 * 120 + 55 + 49;
const hmac = (secret, payload) => createHmac("sha256", secret).update(payload).digest("hex");
let visitor = 0;
const post = async (path, body, headers = {}) => {
  const response = await fetch(SITE + path, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-real-ip": `10.0.0.${++visitor}`, ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
};
const order = (extra = {}) => post("/api/checkout", { mode: "order", lines, customer, expectedTotal: TOTAL, ...extra });
const pay = (fields) => {
  const payment = { id: `pay_${++counter}`, currency: "INR", status: "captured", order_id: null, ...fields };
  remote.payments.set(payment.id, payment);
  return payment;
};
const webhook = (event, payload) => {
  const raw = JSON.stringify({ event, payload });
  return post("/api/webhooks/razorpay", raw, { "x-razorpay-signature": hmac(WEBHOOK_SECRET, raw) });
};
const page = async (url) => (await fetch(SITE + url)).text();

test("a one-time order is priced by the server, paid and confirmed", async () => {
  const placed = await order();
  assert.equal(placed.status, 200);
  assert.equal(remote.orders.get(placed.body.razorpayOrderId).amount, TOTAL * 100);
  assert.match(await page(placed.body.url), /Payment not received yet/);

  const payment = pay({ order_id: placed.body.razorpayOrderId, amount: TOTAL * 100, status: "authorized" });
  const proof = { mode: "order", id: placed.body.id, paymentId: payment.id };
  assert.equal((await post("/api/checkout/verify", { ...proof, signature: "0".repeat(64) })).status, 400);

  const signature = hmac(SECRET, `${placed.body.razorpayOrderId}|${payment.id}`);
  assert.deepEqual((await post("/api/checkout/verify", { ...proof, signature })).body, { ok: true });
  assert.equal(payment.status, "captured");
  assert.match(await page(placed.body.url), /Your order is confirmed/);
});

test("wrong totals, quantities, products and addresses are refused", async () => {
  assert.equal((await order({ expectedTotal: 1 })).status, 409);
  assert.equal((await order({ lines: [] })).status, 400);
  assert.equal((await order({ lines: [{ variantId: "lime-pickle", quantity: -1 }] })).status, 400);
  assert.equal((await order({ lines: [{ variantId: "lime-pickle", quantity: 0.5 }] })).status, 400);
  assert.equal((await order({ lines: [{ variantId: "nope", quantity: 1 }] })).status, 400);
  assert.equal((await order({ customer: { ...customer, phone: "12345" } })).status, 400);
  assert.equal((await order({ customer: { ...customer, pincode: "0000" } })).status, 400);
});

test("a payment for the wrong amount never marks an order paid", async () => {
  const placed = await order();
  const payment = pay({ order_id: placed.body.razorpayOrderId, amount: 100 });
  assert.equal((await webhook("payment.captured", { payment: { entity: payment } })).status, 500);
  assert.doesNotMatch(await page(placed.body.url), /Your order is confirmed/);
});

test("the webhook confirms an order, and unsigned webhooks are refused", async () => {
  const placed = await order();
  const payment = pay({ order_id: placed.body.razorpayOrderId, amount: TOTAL * 100 });
  const event = { payment: { entity: payment } };
  assert.equal((await post("/api/webhooks/razorpay", { event: "payment.captured", payload: event }, { "x-razorpay-signature": "bad" })).status, 400);
  assert.equal((await webhook("payment.captured", event)).status, 200);
  assert.equal((await webhook("payment.captured", event)).status, 200);
  await webhook("payment.failed", event);
  remote.payments.delete(payment.id);
  assert.match(await page(placed.body.url), /Your order is confirmed/);
});

test("the order page finds a payment that nobody reported", async () => {
  const placed = await order();
  pay({ order_id: placed.body.razorpayOrderId, amount: TOTAL * 100 });
  assert.match(await page(placed.body.url), /Your order is confirmed/);
});

test("a WhatsApp order is saved unpaid with a link to send it", async () => {
  const placed = await order({ channel: "whatsapp" });
  assert.equal(placed.body.razorpayOrderId, null);
  assert.match(await page(placed.body.url), /wa\.me\/919000000000/);
});

test("a cash on delivery order is placed without a payment", async () => {
  const placed = await order({ channel: "cod" });
  assert.equal(placed.status, 200);
  assert.equal(placed.body.razorpayOrderId, null);
  const html = (await page(placed.body.url)).replaceAll("<!-- -->", "");
  assert.match(html, /Your order is placed/);
  assert.match(html, /keep ₹344 ready in cash/);
  assert.doesNotMatch(html, /12 Test Road|9845000000/); // the link alone does not reveal the address
});

test("a refund made in Razorpay shows on the order", async () => {
  const placed = await order();
  const payment = pay({ order_id: placed.body.razorpayOrderId, amount: TOTAL * 100 });
  await webhook("payment.captured", { payment: { entity: payment } });
  await webhook("refund.processed", { payment: { entity: { ...payment, status: "captured" } } }); // only part refunded
  assert.match(await page(placed.body.url), /Your order is confirmed/);
  await webhook("refund.processed", { payment: { entity: { ...payment, status: "refunded" } } });
  assert.match(await page(placed.body.url), /This order was refunded/);
});

test("account pages need a login", async () => {
  for (const path of ["/account", "/account/addresses", "/account/profile"]) {
    const html = await (await fetch(SITE + path, { headers: { cookie: "khaadyam_session=forged" } })).text();
    assert.doesNotMatch(html, /Log out/);
    assert.match(html, /Create an account/);
  }
});

test("each monthly charge creates exactly one box", async () => {
  const discounted = 295 - 30 + 49; // 10% off ₹295, plus delivery
  const placed = await post("/api/checkout", { mode: "subscription", lines, tenure: 12, planName: "Test box", customer, expectedTotal: discounted });
  assert.equal(placed.status, 200);
  const sub = remote.subscriptions.get(placed.body.razorpaySubscriptionId);
  assert.equal(sub.total_count, 12);
  assert.equal(remote.plans.get(sub.plan_id).item.amount, discounted * 100);

  const first = pay({ amount: discounted * 100 });
  sub.status = "active";
  const signature = hmac(SECRET, `${first.id}|${sub.id}`);
  assert.deepEqual((await post("/api/checkout/verify", { mode: "subscription", id: placed.body.id, paymentId: first.id, signature })).body, { ok: true });
  await webhook("subscription.charged", { subscription: { entity: sub }, payment: { entity: first } });
  assert.match((await page(placed.body.url)).replaceAll("<!-- -->", ""), /Boxes \(1 of 12\)/);

  const second = pay({ amount: discounted * 100 });
  await webhook("subscription.charged", { subscription: { entity: sub }, payment: { entity: second } });
  const html = (await page(placed.body.url)).replaceAll("<!-- -->", "");
  assert.match(html, /monthly box is active/);
  assert.match(html, /Boxes \(2 of 12\)/);

  // The kitchen is reminded of the gift in box 6, and only there.
  const expires = Date.now() + 60_000;
  const cookie = `khaadyam_admin=${expires}.${hmac("a-long-test-password", `admin:${expires}`)}`;
  const admin = async (tab) => (await (await fetch(`${SITE}/admin?tab=${tab}`, { headers: { cookie } })).text()).replaceAll("<!-- -->", "").match(/<main.*<\/main>/s)[0];
  for (let box = 3; box <= 5; box++) await webhook("subscription.charged", { subscription: { entity: sub }, payment: { entity: pay({ amount: discounted * 100 }) } });
  assert.match(await admin("orders"), /Monthly box 5 of 12/);
  assert.doesNotMatch(await admin("orders"), /Include gift/);
  assert.match(await admin("subscriptions"), /Next gift: <strong>Brass bharani spoon<\/strong>, in box 6/);
  for (let box = 6; box <= 7; box++) await webhook("subscription.charged", { subscription: { entity: sub }, payment: { entity: pay({ amount: discounted * 100 }) } });
  const toPack = await admin("orders");
  assert.equal(toPack.match(/Include gift/g).length, 1);
  assert.match(toPack, /Monthly box 6 of 12<\/p><ul.*?<\/ul><p[^>]*>Include gift: Brass bharani spoon/);
  assert.match(await admin("subscriptions"), /Next gift: <strong>Seasonal Malnad tokku<\/strong>, in box 9/);
});

test("memories wait for approval and admin needs a login", async () => {
  assert.equal((await post("/api/memories", { quote: "Ajji's kitchen in the rain", author: "Test" })).status, 200);
  assert.deepEqual((await (await fetch(`${SITE}/api/storefront`)).json()).memories, []);
  for (const cookie of ["", "khaadyam_admin=9999999999999.forged"]) {
    const response = await fetch(`${SITE}/admin`, { redirect: "manual", headers: { cookie } });
    assert.equal(response.headers.get("location"), "/admin/login");
  }
});

test("checkout is rate limited per visitor", async () => {
  const statuses = [];
  for (let i = 0; i < 21; i++) {
    statuses.push((await post("/api/checkout", { mode: "order", lines, customer, expectedTotal: 1 }, { "x-real-ip": "10.9.9.9" })).status);
  }
  assert.equal(statuses.at(-2), 409);
  assert.equal(statuses.at(-1), 429);
});
