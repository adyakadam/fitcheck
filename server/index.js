// Load environment variables from .env into process.env
// This must happen before anything else tries to read process.env
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3001;

// --- Middleware ---
// Middleware is code that runs on every request before it hits your route handlers.

// Allow requests from our React frontend (different port = different "origin")
app.use(cors({ origin: "http://localhost:5173" }));

// Parse incoming JSON request bodies (so we can read req.body)
app.use(express.json());

// Serve uploaded images as static files at /uploads/<filename>
// e.g. http://localhost:3001/uploads/jacket.jpg
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// --- Routes ---
// We'll import route files here as we build them.
// Keeping routes in separate files prevents index.js from becoming a mess.
const wardrobeRoutes = require("./routes/wardrobe");
app.use("/api/wardrobe", wardrobeRoutes);

const outfitRoutes = require("./routes/outfits");
app.use("/api/outfits", outfitRoutes);

const matchRoutes = require("./routes/matches");
app.use("/api/matches", matchRoutes);

const donationRoutes = require("./routes/donations");
app.use("/api/donations", donationRoutes);

const collectionRoutes = require("./routes/collections");
app.use("/api/collections", collectionRoutes);

const savedOutfitsRoutes = require("./routes/savedOutfits");
app.use("/api/saved-outfits", savedOutfitsRoutes);

// --- Health check ---
// A simple route to confirm the server is running. Useful for debugging.
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "FitCheck server is running" });
});

// --- Start server ---
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
