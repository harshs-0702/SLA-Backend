const express = require("express");
const router = express.Router();
const db = require("../firebase");

const COLLECTION_NAME = "products";

/**
 * Formats a Firestore document into the standard product response object,
 * falling back to the Firestore document ID if `id` is not stored in the data.
 */
function formatProduct(doc) {
  const data = doc.data() || {};
  return {
    productKey: doc.id,
    id: data.id !== undefined && data.id !== null ? data.id : doc.id,
    sourceCatalog: data.sourceCatalog ?? "",
    name: data.name ?? "",
    category: data.category ?? "",
    desc: data.desc ?? "",
    price: data.price ?? "",
    img: data.img ?? data.image ?? "",
    image: data.image ?? data.img ?? "",
    badge: data.badge ?? null,
    type: data.type ?? "",
    material: data.material ?? "",
    size: data.size ?? "",
    color: data.color ?? "",
    active: data.active ?? false,
    createdAt: data.createdAt ?? null,
  };
}

/**
 * Logs request metadata, response status, and a non-sensitive summary.
 */
function logRequest(req, status, summary) {
  console.log("[Products API]", {
    method: req.method,
    url: req.originalUrl,
    params: req.params,
    query: req.query,
    status,
    summary,
  });
}

function logError(req, status, err) {
  const isDev = process.env.NODE_ENV !== "production";
  console.error("[Products API Error]", {
    method: req.method,
    url: req.originalUrl,
    params: req.params,
    query: req.query,
    status,
    message: err.message,
    ...(isDev ? { stack: err.stack } : {}),
  });
}

// GET /api/products - Fetch all active products (optional ?category= filter)
router.get("/", async (req, res) => {
  try {
    const categoryFilter =
      typeof req.query.category === "string" ? req.query.category.trim() : "";

    const snapshot = await db
      .collection(COLLECTION_NAME)
      .where("active", "==", true)
      .get();

    let products = snapshot.docs.map(formatProduct);

    if (categoryFilter) {
      const normalized = categoryFilter.toLowerCase();
      products = products.filter(
        (p) => typeof p.category === "string" && p.category.trim().toLowerCase() === normalized
      );
    }

    const payload = {
      success: true,
      count: products.length,
      products,
    };

    logRequest(req, 200, {
      success: true,
      count: products.length,
      categoryFilter: categoryFilter || null,
    });

    return res.status(200).json(payload);
  } catch (err) {
    logError(req, 500, err);
    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
});

// GET /api/products/:id - Fetch a single active product by `id` field or Firestore doc ID
router.get("/:id", async (req, res) => {
  try {
    const rawId = req.params.id;

    // 1. Try matching by Firestore document ID
    const docSnap = await db.collection(COLLECTION_NAME).doc(rawId).get();
    if (docSnap.exists) {
      const data = docSnap.data();
      if (data && data.active === true) {
        const product = formatProduct(docSnap);
        logRequest(req, 200, { success: true, matchedBy: "docId", found: true });
        return res.status(200).json({ success: true, product });
      }
    }

    // 2. Fallback: match by `id` field (supporting string or numeric id)
    const numericId = Number(rawId);
    const idCandidates =
      rawId.trim() !== "" && Number.isFinite(numericId)
        ? [rawId, numericId]
        : [rawId];

    const querySnap = await db
      .collection(COLLECTION_NAME)
      .where("id", "in", idCandidates)
      .get();

    const activeDoc = querySnap.docs.find((d) => d.data()?.active === true);
    if (!activeDoc) {
      logRequest(req, 404, { success: false, found: false });
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const product = formatProduct(activeDoc);
    logRequest(req, 200, { success: true, matchedBy: "idField", found: true });
    return res.status(200).json({ success: true, product });
  } catch (err) {
    logError(req, 500, err);
    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
});

module.exports = router;
