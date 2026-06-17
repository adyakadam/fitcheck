const express = require("express");
const router = express.Router();
const { ObjectId } = require("mongodb");
const { connectDB } = require("../db");

// GET /api/collections
router.get("/", async (req, res) => {
  try {
    const db = await connectDB();
    const collections = await db.collection("collections").find().sort({ createdAt: -1 }).toArray();
    res.json(collections.map(({ _id, ...rest }) => ({ id: _id.toString(), ...rest })));
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch collections" });
  }
});

// POST /api/collections — create a new collection
router.post("/", async (req, res) => {
  try {
    const { name, description } = req.body;
    const newCollection = { name, description, itemIds: [], outfitIds: [], createdAt: new Date() };
    const db = await connectDB();
    const result = await db.collection("collections").insertOne(newCollection);
    res.status(201).json({ id: result.insertedId.toString(), ...newCollection });
  } catch (error) {
    res.status(500).json({ error: "Failed to create collection" });
  }
});

// POST /api/collections/:id/items — add an item to a collection
router.post("/:id/items", async (req, res) => {
  try {
    const { itemId } = req.body;
    const db = await connectDB();
    await db.collection("collections").updateOne(
      { _id: new ObjectId(req.params.id) },
      { $addToSet: { itemIds: itemId } } // $addToSet prevents duplicates
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to add item" });
  }
});

// DELETE /api/collections/:id/items/:itemId — remove an item from a collection
router.delete("/:id/items/:itemId", async (req, res) => {
  try {
    const db = await connectDB();
    await db.collection("collections").updateOne(
      { _id: new ObjectId(req.params.id) },
      { $pull: { itemIds: req.params.itemId } }
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to remove item" });
  }
});

// POST /api/collections/:id/outfits — add a saved outfit to a collection
router.post("/:id/outfits", async (req, res) => {
  try {
    const { outfitId } = req.body;
    const db = await connectDB();
    await db.collection("collections").updateOne(
      { _id: new ObjectId(req.params.id) },
      { $addToSet: { outfitIds: outfitId } }
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to add outfit" });
  }
});

// DELETE /api/collections/:id/outfits/:outfitId — remove an outfit from a collection
router.delete("/:id/outfits/:outfitId", async (req, res) => {
  try {
    const db = await connectDB();
    await db.collection("collections").updateOne(
      { _id: new ObjectId(req.params.id) },
      { $pull: { outfitIds: req.params.outfitId } }
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to remove outfit" });
  }
});

// DELETE /api/collections/:id — delete a collection entirely
router.delete("/:id", async (req, res) => {
  try {
    const db = await connectDB();
    await db.collection("collections").deleteOne({ _id: new ObjectId(req.params.id) });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete collection" });
  }
});

module.exports = router;
