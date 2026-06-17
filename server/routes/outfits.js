const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const { matchOutfits } = require("../services/claude");
const { getWardrobe } = require("./wardrobe");

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `inspo-${Date.now()}${ext}`);
  },
});
const upload = multer({ storage });

// POST /api/outfits/match
router.post("/match", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No inspiration image provided" });
    }

    // Fetch current wardrobe from MongoDB so Claude has up-to-date items
    const wardrobeItems = await getWardrobe();
    const { suggestions, missingPieces } = await matchOutfits(req.file.path, wardrobeItems);

    // Return the server-hosted image URL so it persists after the session ends
    const inspirationUrl = `/uploads/${req.file.filename}`;
    res.json({ suggestions, missingPieces, inspirationUrl });
  } catch (error) {
    console.error("Error matching outfits:", error);
    res.status(500).json({ error: "Failed to match outfits" });
  }
});

module.exports = router;
