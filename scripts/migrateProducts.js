const { FieldValue } = require("firebase-admin/firestore");
const db = require("../firebase");

const COLLECTION_NAME = "products";

// Exact records from SLA1/marvales.statue/src/api/products.js
const MAIN_CATALOG = [
  { id: 1, name: "Ganesh Moorti", desc: "Makrana Marble • 2ft – 4ft", price: "₹15,000", img: "/assets/images/img1.png" },
  { id: 2, name: "Krishna Statue", desc: "White Marble • Custom Sizes", price: "₹20,000", img: "/assets/images/devi.png" },
  { id: 3, name: "Radha Krishna", desc: "Handcrafted • Fine Finish", price: "₹25,000", img: "/assets/images/img3.jpg" },
  { id: 4, name: "Shiv Parivar", desc: "Wall Art • Custom Design", price: "₹30,000", img: "/assets/images/mahadev.png" },
  { id: 5, name: "Hanuman Ji", desc: "Temple Work • 3ft+", price: "₹18,000", img: "/assets/images/Hanuman ji.webp" },
  { id: 6, name: "Buddha Statue", desc: "Decor Art • Smooth Finish", price: "₹12,000", img: "/assets/images/Ram_darbar.jpg" },
  { id: 7, name: "Ganesh Moorti", desc: "Makrana Marble • 2ft – 4ft", price: "₹15,000", img: "/assets/images/img1.png" },
  { id: 8, name: "Krishna Statue", desc: "White Marble • Custom Sizes", price: "₹20,000", img: "/assets/images/devi.png" },
  { id: 9, name: "Radha Krishna", desc: "Handcrafted • Fine Finish", price: "₹25,000", img: "/assets/images/img3.jpg" },
  { id: 10, name: "Shiv Parivar", desc: "Wall Art • Custom Design", price: "₹30,000", img: "/assets/images/mahadev.png" },
  { id: 11, name: "Hanuman Ji", desc: "Temple Work • 3ft+", price: "₹18,000", img: "/assets/images/Hanuman ji.webp" },
  { id: 12, name: "Buddha Statue", desc: "Decor Art • Smooth Finish", price: "₹12,000", img: "/assets/images/Ram_darbar.jpg" },
  { id: 13, name: "Ganesh Moorti", desc: "Makrana Marble • 2ft – 4ft", price: "₹15,000", img: "/assets/images/img1.png" },
  { id: 14, name: "Krishna Statue", desc: "White Marble • Custom Sizes", price: "₹20,000", img: "/assets/images/devi.png" },
  { id: 15, name: "Radha Krishna", desc: "Handcrafted • Fine Finish", price: "₹25,000", img: "/assets/images/img3.jpg" },
  { id: 16, name: "Shiv Parivar", desc: "Wall Art • Custom Design", price: "₹30,000", img: "/assets/images/mahadev.png" },
  { id: 17, name: "Hanuman Ji", desc: "Temple Work • 3ft+", price: "₹18,000", img: "/assets/images/Hanuman ji.webp" },
  { id: 18, name: "Buddha Statue", desc: "Decor Art • Smooth Finish", price: "₹12,000", img: "/assets/images/Ram_darbar.jpg" },

];



// Exact records from SLA1/marvales.statue/src/api/category.js
const CATEGORY_CATALOG = {
  "Ganesh Moorti": [
    { id: 1, name: "Ganesh Moorti", desc: "Makrana Marble • 2ft – 4ft", price: "₹15,000", image: "/assets/images/mahadev.png" },
    { id: 2, name: "Ganesh Moorti", desc: "Makrana Marble • 2ft – 4ft", price: "₹15,000", image: "/assets/images/img1.png" },
    { id: 10, name: "Ganesh Moorti", desc: "Makrana Marble • 2ft – 4ft", price: "₹15,000", image: "/assets/images/img1.png" },
    { id: 11, name: "Ganesh Moorti", desc: "Makrana Marble • 2ft – 4ft", price: "₹15,000", image: "/assets/images/img1.png" },
    { id: 12, name: "Ganesh Moorti", desc: "Makrana Marble • 2ft – 4ft", price: "₹15,000", image: "/assets/images/img1.png" },
  ],
  "Krishna Statue": [
    { id: 3, name: "Krishna Statue", desc: "White Marble • Custom Sizes", price: "₹20,000", image: "/assets/images/devi.png" },
    { id: 4, name: "Krishna Statue", desc: "White Marble • Custom Sizes", price: "₹20,000", image: "/assets/images/devi.png" },
  ],
  "Radha Krishna": [
    { id: 5, name: "Radha Krishna", desc: "Handcrafted • Fine Finish", price: "₹25,000", image: "/assets/images/img3.jpg" },
    { id: 6, name: "Radha Krishna", desc: "Handcrafted • Fine Finish", price: "₹25,000", image: "/assets/images/img3.jpg" },
  ],
  "Shiva Statues": [
    { id: 7, name: "Shiv Parivar", desc: "Wall Art • Custom Design", price: "₹30,000", image: "/assets/images/mahadev.png" },
  ],
  "Hanuman Ji": [
    { id: 8, name: "Hanuman Ji", desc: "Temple Work • 3ft+", price: "₹18,000", image: "/assets/images/Hanuman ji.webp" },
  ],
  "Buddha Statue": [
    { id: 9, name: "Buddha Statue", desc: "Decor Art • Smooth Finish", price: "₹12,000", image: "/assets/images/img6.png" },
  ],
};

function buildRecord(raw, sourceCatalog, categoryName) {
  const imagePath = raw.img || raw.image || "";
  const docId = `${sourceCatalog}-${raw.id}`;

  const data = {
    id: raw.id,
    sourceCatalog,
    name: raw.name,
    desc: raw.desc,
    price: raw.price,
    img: imagePath,
    image: imagePath,
    active: true,
  };

  if (sourceCatalog === "category" && categoryName) {
    data.category = categoryName;
  }

  return { docId, data };
}

function prepareAllRecords() {
  const records = [];

  for (const item of MAIN_CATALOG) {
    records.push(buildRecord(item, "main", null));
  }

  for (const [categoryName, items] of Object.entries(CATEGORY_CATALOG)) {
    for (const item of items) {
      records.push(buildRecord(item, "category", categoryName));
    }
  }

  return records;
}

function validateRecords(records) {
  const docIdCounts = new Map();
  const duplicateDocIds = [];
  const missingFields = [];
  const byNumericId = new Map();

  for (const { docId, data } of records) {
    const prev = docIdCounts.get(docId) || 0;
    docIdCounts.set(docId, prev + 1);
    if (prev === 1) {
      duplicateDocIds.push(docId);
    }

    const missing = [];
    if (data.id === undefined || data.id === null) missing.push("id");
    if (!data.name) missing.push("name");
    if (!data.desc) missing.push("desc");
    if (!data.price) missing.push("price");
    if (!data.img || !data.image) missing.push("img/image");
    if (data.sourceCatalog === "category" && !data.category) missing.push("category");

    if (missing.length > 0) {
      missingFields.push({ docId, missing });
    }

    if (!byNumericId.has(data.id)) {
      byNumericId.set(data.id, []);
    }
    byNumericId.get(data.id).push({ docId, data });
  }

  const numericIdConflicts = [];
  for (const [numId, entries] of byNumericId.entries()) {
    if (entries.length > 1) {
      const first = entries[0].data;
      const differs = entries.some(
        (e) =>
          e.data.name !== first.name ||
          e.data.price !== first.price ||
          e.data.image !== first.image ||
          e.data.desc !== first.desc
      );
      numericIdConflicts.push({
        numericId: numId,
        differs,
        records: entries.map((e) => ({
          docId: e.docId,
          name: e.data.name,
          category: e.data.category || "(none)",
          price: e.data.price,
          image: e.data.image,
        })),
      });
    }
  }

  return { duplicateDocIds, missingFields, numericIdConflicts };
}

async function run() {
  const isWriteMode = process.argv.includes("--write");
  const allowOverwrite = process.argv.includes("--overwrite");
  const mode = isWriteMode ? "WRITE" : "DRY-RUN";

  console.log(`[Migration] Mode: ${mode}`);
  console.log(`[Migration] Target Collection: ${COLLECTION_NAME}`);

  const records = prepareAllRecords();
  console.log(`[Migration] Total Prepared Records: ${records.length}`);
  console.log(`  - Main catalog (main-1..main-18): ${MAIN_CATALOG.length}`);
  console.log(
    `  - Category catalog (category-1..category-12): ${records.length - MAIN_CATALOG.length}`
  );

  console.log("\n[Migration] Prepared Document Summaries:");
  for (const { docId, data } of records) {
    const catLabel = data.category ? ` | category="${data.category}"` : "";
    console.log(
      `  - ${docId} | id=${data.id} | ${data.name} | ${data.price} | ${data.img}${catLabel}`
    );
  }

  const validation = validateRecords(records);

  console.log("\n[Validation Summary]");
  console.log(`  - Duplicate document IDs: ${validation.duplicateDocIds.length}`);
  if (validation.duplicateDocIds.length > 0) {
    console.log("    Duplicates:", validation.duplicateDocIds);
  }

  console.log(`  - Records with missing required fields: ${validation.missingFields.length}`);
  if (validation.missingFields.length > 0) {
    console.log("    Missing:", JSON.stringify(validation.missingFields, null, 2));
  }

  console.log(
    `  - Numeric ID overlaps across catalogs (preserved separately via docId): ${validation.numericIdConflicts.length}`
  );
  for (const conflict of validation.numericIdConflicts) {
    const kind = conflict.differs ? "DATA CONFLICT" : "IDENTICAL";
    const summary = conflict.records
      .map((r) => `${r.docId}(${r.name}, ${r.price}, ${r.image})`)
      .join(" vs ");
    console.log(`    * numeric id=${conflict.numericId} [${kind}]: ${summary}`);
  }

  if (!isWriteMode) {
    console.log("\n[Migration] Dry-run complete. No data was written to Firestore.");
    return;
  }

  if (validation.duplicateDocIds.length > 0 || validation.missingFields.length > 0) {
    throw new Error("Validation failed. Aborting Firestore write.");
  }

  const collectionRef = db.collection(COLLECTION_NAME);
  const refs = records.map((r) => collectionRef.doc(r.docId));
  const snapshots = await db.getAll(...refs);
  const existingDocIds = snapshots.filter((s) => s.exists).map((s) => s.id);

  if (existingDocIds.length > 0 && !allowOverwrite) {
    throw new Error(
      `Overwrite protection: ${existingDocIds.length} document(s) already exist (${existingDocIds.join(", ")}). Pass --overwrite to update existing records.`
    );
  }

  const batch = db.batch();
  for (const { docId, data } of records) {
    batch.set(
      collectionRef.doc(docId),
      {
        ...data,
        createdAt: FieldValue.serverTimestamp(),
      },
      { merge: allowOverwrite }
    );
  }

  await batch.commit();
  console.log(`\n[Migration] Successfully wrote ${records.length} documents to "${COLLECTION_NAME}".`);
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    const isDev = process.env.NODE_ENV !== "production";
    console.error("[Migration Error]", {
      message: err.message,
      ...(isDev ? { stack: err.stack } : {}),
    });
    process.exit(1);
  });
