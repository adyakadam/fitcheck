const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const { ObjectId } = require("mongodb");
const { connectDB } = require("../db");
const { tagClothingItem } = require("../services/claude");

// Multer config — saves uploaded images to /uploads with a timestamped filename
const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

// --- GET /api/wardrobe ---
// Returns all wardrobe items from MongoDB, newest first
router.get("/", async (req, res) => {
  try {
    const db = await connectDB();
    const items = await db
      .collection("wardrobe")
      .find()
      .sort({ createdAt: -1 }) // newest first
      .toArray();

    // MongoDB uses _id instead of id — remap so the frontend stays consistent
    const mapped = items.map(({ _id, ...rest }) => ({ id: _id.toString(), ...rest }));
    res.json(mapped);
  } catch (error) {
    console.error("Error fetching wardrobe:", error);
    res.status(500).json({ error: "Failed to fetch wardrobe" });
  }
});

// --- POST /api/wardrobe ---
// Uploads an image, tags it with Claude, saves to MongoDB
router.post("/", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No image file provided" });
    }

    const imageUrl = `/uploads/${req.file.filename}`;
    const tags = await tagClothingItem(req.file.path);

    const newItem = {
      imageUrl,
      tags,
      createdAt: new Date(),
    };

    const db = await connectDB();
    const result = await db.collection("wardrobe").insertOne(newItem);

    // Return the item with id (string) instead of MongoDB's _id object
    res.status(201).json({ id: result.insertedId.toString(), ...newItem });
  } catch (error) {
    console.error("Error processing wardrobe upload:", error);
    res.status(500).json({ error: "Failed to process image" });
  }
});

// --- POST /api/wardrobe/reclaim ---
// Re-adds an item that was moved to donations back into the wardrobe
router.post("/reclaim", async (req, res) => {
  try {
    const item = { ...req.body, createdAt: new Date() };
    const db = await connectDB();
    const result = await db.collection("wardrobe").insertOne(item);
    res.status(201).json({ id: result.insertedId.toString(), ...item });
  } catch (error) {
    console.error("Error reclaiming item:", error);
    res.status(500).json({ error: "Failed to reclaim item" });
  }
});

// --- DELETE /api/wardrobe/:id ---
// Removes an item by its MongoDB _id
router.delete("/:id", async (req, res) => {
  try {
    const db = await connectDB();
    const result = await db
      .collection("wardrobe")
      .deleteOne({ _id: new ObjectId(req.params.id) });

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: "Item not found" });
    }

    res.json({ success: true });
  } catch (error) {
    console.error("Error deleting wardrobe item:", error);
    res.status(500).json({ error: "Failed to delete item" });
  }
});

// getWardrobe helper used by the outfits route to read current items
async function getWardrobe() {
  const db = await connectDB();
  const items = await db.collection("wardrobe").find().toArray();
  return items.map(({ _id, ...rest }) => ({ id: _id.toString(), ...rest }));
}

module.exports = router;
module.exports.getWardrobe = getWardrobe;
