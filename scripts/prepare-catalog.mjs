import { copyFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourceRoot = path.resolve(root, "..");
const sourceProducts = ["b3books-products.json", "b3books-products-page-2.json"];
const sourceManifest = path.join(sourceRoot, "b3books-assets/product-images-manifest.json");
const sourceImages = path.join(sourceRoot, "b3books-assets/product-images");
const products = [];
for (const file of sourceProducts) {
  const data = JSON.parse(await readFile(path.join(sourceRoot, file), "utf8"));
  products.push(...(data.products || []));
}

const imageManifest = JSON.parse(await readFile(sourceManifest, "utf8"));
const imagesByProduct = new Map();
for (const image of imageManifest) {
  const id = String(image.product_id);
  const rows = imagesByProduct.get(id) || [];
  rows.push(image);
  imagesByProduct.set(id, rows);
}

function parseCsv(csv) {
  const rows = [];
  let row = [];
  let value = "";
  let quoted = false;
  for (let i = 0; i < csv.length; i += 1) {
    const char = csv[i];
    if (quoted && char === '"' && csv[i + 1] === '"') { value += '"'; i += 1; }
    else if (char === '"') quoted = !quoted;
    else if (char === "," && !quoted) { row.push(value); value = ""; }
    else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && csv[i + 1] === "\n") i += 1;
      row.push(value); value = "";
      if (row.some((cell) => cell !== "")) rows.push(row);
      row = [];
    } else value += char;
  }
  if (value || row.length) { row.push(value); rows.push(row); }
  const [headers, ...records] = rows;
  return records.map((record) => Object.fromEntries(headers.map((header, index) => [header, record[index] ?? ""])));
}

const csvRows = parseCsv(await readFile(path.join(sourceRoot, "b3books-export/b3books-products-first-500.csv"), "utf8"));
const csvByProduct = new Map(csvRows.map((row) => [String(row.product_id), row]));
const publicImages = path.resolve(root, "public/images/books");
const productDetails = path.resolve(root, "public/data/products");
for (const outputPath of [publicImages, productDetails]) {
  if (!outputPath.startsWith(`${root}${path.sep}`)) throw new Error(`Generated path is outside the project: ${outputPath}`);
  await rm(outputPath, { recursive: true, force: true });
  await mkdir(outputPath, { recursive: true });
}

const normalizeUrl = (source) => {
  const url = new URL(source);
  url.searchParams.sort();
  return url.href;
};
const slugify = (text) => text.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const publisherFor = (product) => {
  const tag = (product.tags || []).find((item) => /\b(publication|publications|publishing|publisher)\b/i.test(item));
  const match = tag?.match(/^(.+?)\s+(?:publications?|publishing|publisher)\b/i);
  if (match) return match[1].trim();
  return /^b3\s*books?$/i.test(product.vendor || "") ? "Other publishers" : product.vendor || "Other publishers";
};
const languagesFor = (product) => {
  const text = `${product.title} ${(product.tags || []).join(" ")}`.toLowerCase();
  const languages = [];
  if (/hindi/.test(text)) languages.push("Hindi");
  if (/english/.test(text)) languages.push("English");
  if (/bilingual|multilingual/.test(text)) languages.push("Multilingual");
  return languages.length ? [...new Set(languages)] : ["Other"];
};

const fullProducts = [];
const productIndex = [];
const seen = new Set();
let missingProductImages = 0;

for (const product of products) {
  const id = String(product.id);
  if (seen.has(id)) continue;
  seen.add(id);
  const manifestRows = imagesByProduct.get(id) || [];
  const localImages = (product.images || []).map((image, index) => {
    const row = manifestRows.find((candidate) => normalizeUrl(candidate.url) === normalizeUrl(image.src)) || manifestRows[index];
    if (!row) { missingProductImages += 1; return { ...image, localSrc: null }; }
    return { ...image, localSrc: `/images/books/${row.file}` };
  });
  const sourceVariant = product.variants?.[0];
  if (!sourceVariant) continue;
  const csvRow = csvByProduct.get(id);
  const variants = product.variants.map((variant) => ({
    ...variant,
    inventory_quantity: variant.inventory_quantity ?? (csvRow?.variant_id === String(variant.id) && csvRow.inventory_quantity !== "" ? Number(csvRow.inventory_quantity) : null),
  }));
  const price = Number(sourceVariant.price) || 0;
  const compareAt = Number(sourceVariant.compare_at_price) || 0;
  const author = /^b3\s*books?$/i.test(product.vendor || "") ? "BooksNow" : product.vendor || "BooksNow";
  const category = (() => {
    const text = `${product.title} ${product.product_type} ${(product.tags || []).join(" ")}`.toLowerCase();
    if (/gift|gifting|gift set|gift pack/.test(text)) return "Gifting";
    if (/stationery|pen |pencil|sketch|art supplies|marker|notebook|diary|sticky note/.test(text)) return "Stationery";
    if (/novel|fiction|thriller|manga|comic|story book|literature|romance|fantasy/.test(text)) return "Novels";
    if (/class \d|class [ivx]|cbse|ncert|school|textbook|sample paper/.test(text)) return "School";
    if (/combo|book set|complete set|pack of|set of \d|bundle/.test(text)) return "Combos";
    return "Exams";
  })();
  const fullProduct = {
    ...product,
    id,
    author,
    category,
    price,
    compareAt: compareAt > price ? compareAt : 0,
    featured: (product.tags || []).some((tag) => /bestseller|featured|mppsc prelims 2027/i.test(tag)),
    product_url: csvRow?.product_url || `https://b3books.in/products/${product.handle}`,
    variants,
    images: localImages,
    image: localImages.find((image) => image.localSrc)?.localSrc || null,
  };
  fullProducts.push(fullProduct);
  const indexProduct = {
    id,
    title: product.title,
    handle: product.handle,
    author,
    category,
    price,
    compareAt: compareAt > price ? compareAt : 0,
    image: fullProduct.image,
    featured: fullProduct.featured,
    productType: product.product_type,
    tags: product.tags || [],
    publisher: publisherFor(product),
    languages: languagesFor(product),
    available: variants.some((variant) => variant.available),
  };
  productIndex.push(indexProduct);
  await writeFile(path.join(productDetails, `${id}.json`), `${JSON.stringify(fullProduct)}\n`);
}

const fullById = new Map(fullProducts.map((product) => [product.id, product]));
const collectionMap = new Map();
for (const product of fullProducts) {
  for (const rawTag of product.tags || []) {
    const title = rawTag.trim();
    const handle = slugify(title);
    if (!handle) continue;
    const collection = collectionMap.get(handle) || { handle, title, kind: "products", productIds: [], image: product.image };
    if (!collection.productIds.includes(product.id)) collection.productIds.push(product.id);
    if (!collection.image && product.image) collection.image = product.image;
    collectionMap.set(handle, collection);
  }
}

const collectionText = (product) => `${product.title} ${product.product_type} ${(product.tags || []).join(" ")}`.toLowerCase();
const collectionDefinitions = [
  { handle: "all", title: "All Products", match: () => true },
  { handle: "all-products", title: "All Products", match: () => true },
  { handle: "competitive-exam-books", title: "Competitive Exam Books", category: "Exams", kind: "directory" },
  { handle: "school-books", title: "School Books", category: "School", kind: "directory" },
  { handle: "novel", title: "Novels", category: "Novels", kind: "directory" },
  { handle: "gift-items", title: "Gift Items", category: "Gifting", kind: "directory" },
  { handle: "combos", title: "Combos", category: "Combos", kind: "directory" },
  { handle: "stationery", title: "Stationery", category: "Stationery", kind: "directory" },
  { handle: "mppsc", title: "MPPSC Books 2027", match: (product) => /mppsc/i.test(collectionText(product)), kind: "directory" },
  { handle: "mppsc-prelims", title: "MPPSC Prelims Books", match: (product) => /mppsc/i.test(collectionText(product)) && /prelim/i.test(collectionText(product)) },
  { handle: "mppsc-mains", title: "MPPSC Mains Books", match: (product) => /mppsc/i.test(collectionText(product)) && /mains/i.test(collectionText(product)) },
  { handle: "prelims-combo-set", title: "MPPSC Prelims Book Set", match: (product) => /mppsc/i.test(collectionText(product)) && /prelim/i.test(collectionText(product)) && /combo|set|bundle/i.test(collectionText(product)) },
  { handle: "mppsc-mains-combo-set", title: "MPPSC Mains Combo Set", match: (product) => /mppsc/i.test(collectionText(product)) && /mains/i.test(collectionText(product)) && /combo|set|bundle/i.test(collectionText(product)) },
  { handle: "mpesb", title: "MPESB", match: (product) => /mpesb|vyapam/i.test(collectionText(product)) },
  { handle: "mpsi", title: "MPSI Books", match: (product) => /mpsi/i.test(collectionText(product)) },
  { handle: "mpgk", title: "MPGK", match: (product) => /mpgk|madhya pradesh general knowledge/i.test(collectionText(product)) },
  { handle: "upsc-ias", title: "UPSC / IAS", match: (product) => /upsc|civil services|ias/i.test(collectionText(product)) },
];

for (const definition of collectionDefinitions) {
  const matched = definition.category
    ? fullProducts.filter((product) => product.category === definition.category)
    : fullProducts.filter(definition.match);
  const productIds = matched.map((product) => product.id);
  const image = matched.find((product) => product.image)?.image || null;
  const relatedCollections = [...collectionMap.values()]
    .filter((collection) => collection.handle !== definition.handle && collection.productIds.some((id) => {
      const product = fullById.get(id);
      return product && (definition.category ? product.category === definition.category : definition.handle === "mppsc" ? /mppsc/i.test(collectionText(product)) : false);
    }))
    .sort((a, b) => b.productIds.length - a.productIds.length || a.title.localeCompare(b.title))
    .slice(0, definition.handle === "mppsc" ? 16 : 12)
    .map(({ handle, title, productIds: ids, image: cover }) => ({ handle, title, count: ids.length, image: cover }));
  collectionMap.set(definition.handle, {
    handle: definition.handle,
    title: definition.title,
    kind: definition.kind || "products",
    category: definition.category || null,
    count: productIds.length,
    productIds,
    image,
    relatedCollections,
  });
}

const collections = [...collectionMap.values()]
  .map((collection) => ({ ...collection, count: collection.productIds.length }))
  .sort((a, b) => a.title.localeCompare(b.title, undefined, { sensitivity: "base" }));

for (const image of imageManifest) {
  if (!seen.has(String(image.product_id))) continue;
  await copyFile(path.join(sourceImages, image.file), path.join(publicImages, image.file));
}

const dataDirectory = path.join(root, "data");
await mkdir(dataDirectory, { recursive: true });
await writeFile(path.join(dataDirectory, "products.json"), `${JSON.stringify(fullProducts)}\n`);
await writeFile(path.join(dataDirectory, "product-index.json"), `${JSON.stringify(productIndex)}\n`);
await writeFile(path.join(dataDirectory, "collections.json"), `${JSON.stringify(collections)}\n`);
console.log(`Mapped ${fullProducts.length} products, ${imageManifest.length} product images, ${collections.length} collection routes, and ${missingProductImages} unmatched image references.`);
