import { Line, MAX_QUANTITY, Tenure } from "@/lib/pricing";

export interface Customer {
  name: string;
  phone: string;
  email: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  pincode: string;
}

export const STATES = [
  "Karnataka", "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh",
  "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh",
  "Jammu and Kashmir", "Jharkhand", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur",
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
];

/** Shown to the customer as written. */
export class InputError extends Error {}

const asObject = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};

export function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function normalisePhone(value: unknown): string {
  const digits = text(value, 30).replace(/\D/g, "").replace(/^(?:0|91)(?=\d{10}$)/, "");
  if (!/^[6-9]\d{9}$/.test(digits)) throw new InputError("Enter a valid 10-digit Indian mobile number.");
  return digits;
}

export function normaliseEmail(value: unknown): string {
  const email = text(value, 200).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new InputError("Enter a valid email address.");
  return email;
}

export function parseCustomer(value: unknown): Customer {
  const input = asObject(value);
  const customer: Customer = {
    name: text(input.name, 100),
    phone: normalisePhone(input.phone),
    email: text(input.email, 200),
    line1: text(input.line1, 200),
    line2: text(input.line2, 200),
    city: text(input.city, 100),
    state: text(input.state, 60),
    pincode: text(input.pincode, 10).replace(/\s/g, ""),
  };
  if (customer.name.length < 2) throw new InputError("Enter the full name for delivery.");
  if (customer.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) throw new InputError("Enter a valid email address, or leave it empty.");
  if (customer.line1.length < 5) throw new InputError("Enter the house number and street.");
  if (!customer.city) throw new InputError("Enter the city or town.");
  if (!STATES.includes(customer.state)) throw new InputError("Choose a state.");
  if (!/^[1-9]\d{5}$/.test(customer.pincode)) throw new InputError("Enter a valid 6-digit PIN code.");
  return customer;
}

export function parseLines(value: unknown): Line[] {
  if (!Array.isArray(value) || value.length === 0) throw new InputError("Your plate is empty.");
  if (value.length > 100) throw new InputError("There are too many items in this order.");
  const quantities = new Map<string, number>();
  for (const entry of value) {
    const { variantId, quantity } = asObject(entry);
    if (typeof variantId !== "string") throw new InputError("One of the items is not valid.");
    if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1) {
      throw new InputError("One of the quantities is not valid.");
    }
    quantities.set(variantId, (quantities.get(variantId) ?? 0) + quantity);
  }
  return [...quantities].map(([variantId, quantity]) => {
    if (quantity > MAX_QUANTITY) throw new InputError(`You can order up to ${MAX_QUANTITY} of each item. Contact us for bulk orders.`);
    return { variantId, quantity };
  });
}

export function parseTenure(value: unknown): Tenure {
  if (value === 6 || value === 9 || value === 12) return value;
  throw new InputError("Choose 6, 9 or 12 months.");
}

/** Reads a JSON body, treating anything malformed as empty input. */
export async function readBody(request: Request): Promise<Record<string, unknown>> {
  return asObject(await request.json().catch(() => null));
}
