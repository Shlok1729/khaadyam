// Finds photos in public/products named after a product id (e.g. lime-pickle.jpg)
// and records them, so the site shows each photo as soon as the file is added.
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";

const dir = new URL("../public/products/", import.meta.url);
mkdirSync(dir, { recursive: true });
const images = {};
for (const file of readdirSync(dir).sort()) {
  const match = /^(.+)\.(jpe?g|png|webp|avif)$/i.exec(file);
  if (match) images[match[1]] = `/products/${file}`;
}
writeFileSync(new URL("../src/data/product-images.json", import.meta.url), JSON.stringify(images, null, 2) + "\n");
console.log(`Product photos found: ${Object.keys(images).length}`);
