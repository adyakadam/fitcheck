const express = require("express");
const router = express.Router();
const { ObjectId } = require("mongodb");
const { connectDB } = require("../db");

// GET /api/saved-outfits
router.get("/", async (req, res) => {
  try {
    const db = await connectDB();
    const outfits = await db.collection("savedOutfits").find().sort({ createdAt: -1 }).toArray();
    res.json(outfits.map(({ _id, ...rest }) => ({ id: _id.toString(), ...rest })));
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch saved outfits" });
  }
});

// POST /api/saved-outfits — save a new outfit
router.post("/", async (req, res) => {
  try {
    const { name, itemIds } = req.body;
    const newOutfit = { name, itemIds, createdAt: new Date() };
    const db = await connectDB();
    const result = await db.collection("savedOutfits").insertOne(newOutfit);
    res.status(201).json({ id: result.insertedId.toString(), ...newOutfit });
  } catch (error) {
    res.status(500).json({ error: "Failed to save outfit" });
  }
});

// DELETE /api/saved-outfits/:id
router.delete("/:id", async (req, res) => {
  try {
    const db = await connectDB();
    await db.collection("savedOutfits").deleteOne({ _id: new ObjectId(req.params.id) });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete outfit" });
  }
});

module.exports = router;
