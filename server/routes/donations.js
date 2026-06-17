const express = require("express");
const router = express.Router();
const { ObjectId } = require("mongodb");
const { connectDB } = require("../db");

// GET /api/donations — return all donation items
router.get("/", async (req, res) => {
  try {
    const db = await connectDB();
    const items = await db
      .collection("donations")
      .find()
      .sort({ createdAt: -1 })
      .toArray();

    const mapped = items.map(({ _id, ...rest }) => ({ id: _id.toString(), ...rest }));
    res.json(mapped);
  } catch (error) {
    console.error("Error fetching donations:", error);
    res.status(500).json({ error: "Failed to fetch donations" });
  }
});

// POST /api/donations — move an item to the donation pile
router.post("/", async (req, res) => {
  try {
    const item = { ...req.body, createdAt: new Date() };
    const db = await connectDB();
    const result = await db.collection("donations").insertOne(item);
    res.status(201).json({ id: result.insertedId.toString(), ...item });
  } catch (error) {
    console.error("Error saving donation:", error);
    res.status(500).json({ error: "Failed to save donation" });
  }
});

// DELETE /api/donations/:id — remove from donation pile permanently
router.delete("/:id", async (req, res) => {
  try {
    const db = await connectDB();
    await db.collection("donations").deleteOne({ _id: new ObjectId(req.params.id) });
    res.json({ success: true });
  } catch (error) {
    console.error("Error removing donation:", error);
    res.status(500).json({ error: "Failed to remove donation" });
  }
});

module.exports = router;
