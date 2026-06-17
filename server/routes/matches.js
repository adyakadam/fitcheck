const express = require("express");
const router = express.Router();
const { ObjectId } = require("mongodb");
const { connectDB } = require("../db");

// GET /api/matches — return all past matches, newest first
router.get("/", async (req, res) => {
  try {
    const db = await connectDB();
    const matches = await db
      .collection("matches")
      .find()
      .sort({ date: -1 })
      .toArray();

    const mapped = matches.map(({ _id, ...rest }) => ({ id: _id.toString(), ...rest }));
    res.json(mapped);
  } catch (error) {
    console.error("Error fetching matches:", error);
    res.status(500).json({ error: "Failed to fetch matches" });
  }
});

// POST /api/matches — save a new match result
router.post("/", async (req, res) => {
  try {
    const { inspirationPreview, suggestions } = req.body;

    const newMatch = {
      inspirationPreview,
      suggestions,
      date: new Date(),
    };

    const db = await connectDB();
    const result = await db.collection("matches").insertOne(newMatch);

    res.status(201).json({ id: result.insertedId.toString(), ...newMatch });
  } catch (error) {
    console.error("Error saving match:", error);
    res.status(500).json({ error: "Failed to save match" });
  }
});

module.exports = router;
